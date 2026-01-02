from flask import Flask, request, jsonify
from flask_cors import CORS
import jwt
import datetime
from functools import wraps
from db import mysql
import hashlib

JWT_SECRET = "supersecretkey"
JWT_ALGO = "HS256"

app = Flask(__name__)
app.secret_key = "secret123"

app.config["MYSQL_HOST"] = "localhost"
app.config["MYSQL_USER"] = "username"
app.config["MYSQL_PASSWORD"] = "your_password"
app.config["MYSQL_DB"] = "campus_events"

CORS(
    app,
    supports_credentials=True,
    origins=["your_ip"]
)

mysql.init_app(app)

# -------------------------------------------------

def get_permissions(user_id):
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT view_events, propose_events, approve_events, manage_users
        FROM permissions WHERE user_id=%s
    """, (user_id,))
    p = cur.fetchone()
    cur.close()
    if not p:
        return {
            "view_events": False,
            "propose_events": False,
            "approve_events": False,
            "manage_users": False,
        }

    return {
        "view_events": bool(p[0]),
        "propose_events": bool(p[1]),
        "approve_events": bool(p[2]),
        "manage_users": bool(p[3]),
    }

def generate_token(user):
    permissions = get_permissions(user["id"])
    payload = {
        **user,
        "permissions": permissions,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.headers.get("Authorization")
        if not auth or not auth.startswith("Bearer "):
            return jsonify({"success": False}), 401

        try:
            token = auth.split(" ")[1]
            user = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
            request.user = user
        except:
            return jsonify({"success": False}), 401

        return f(*args, **kwargs)
    return decorated

def require_permission(key):
    def decorator(f):
        @wraps(f)
        def wrapped(*args, **kwargs):
            if not request.user["permissions"].get(key):
                return jsonify({"success": False, "message": "Forbidden"}), 403
            return f(*args, **kwargs)
        return wrapped
    return decorator

# -------------------------------------------------
# REGISTER
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()
    name, email, password = data.get("name"), data.get("email"), data.get("password")
    role = data.get("role", "student")

    if not all([name, email, password]):
        return jsonify({"success": False}), 400

    pwd = hashlib.sha256(password.encode()).hexdigest()
    cur = mysql.connection.cursor()

    cur.execute(
        "INSERT INTO users (name,email,password_hash,role) VALUES (%s,%s,%s,%s)",
        (name, email, pwd, role)
    )
    mysql.connection.commit()
    uid = cur.lastrowid

    if role == "admin":
        perms = (1, 1, 1, 1)
    elif role == "teacher":
        perms = (1, 1, 1, 0)   # 👈 approve allowed
    else:  # student
        perms = (1, 1, 0, 0)

    cur.execute("""
        INSERT INTO permissions
        (user_id, view_events, propose_events, approve_events, manage_users)
        VALUES (%s,%s,%s,%s,%s)
    """, (uid, *perms))

    mysql.connection.commit()
    cur.close()

    user = {"id": uid, "name": name, "email": email, "role": role}
    token = generate_token(user)

    return jsonify({"success": True, "token": token, "user": user})

# -------------------------------------------------
# LOGIN
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email, password = data.get("email"), data.get("password")

    pwd = hashlib.sha256(password.encode()).hexdigest()
    cur = mysql.connection.cursor()
    cur.execute(
        "SELECT id,name,email,role FROM users WHERE email=%s AND password_hash=%s",
        (email, pwd)
    )
    row = cur.fetchone()
    cur.close()

    if not row:
        return jsonify({"success": False}), 401

    user = {"id": row[0], "name": row[1], "email": row[2], "role": row[3]}
    token = generate_token(user)

    return jsonify({"success": True, "token": token, "user": user})

# -------------------------------------------------
# EVENTS
@app.route("/api/events")
@token_required
@require_permission("view_events")
def events():
    cur = mysql.connection.cursor()
    cur.execute("SELECT id,title,description,date,status FROM events WHERE status='approved'")
    rows = cur.fetchall()
    cur.close()
    return jsonify([{
        "id": r[0], "title": r[1], "description": r[2], "date": r[3], "status": r[4]
    } for r in rows])

# -------------------------------------------------
@app.route("/api/propose-event", methods=["POST"])
@token_required
@require_permission("propose_events")
def propose_event():
    d = request.get_json()
    cur = mysql.connection.cursor()
    cur.execute(
        "INSERT INTO events (title,description,date,auditorium,sponsor,status) VALUES (%s,%s,%s,%s,%s,'pending')",
        (d["title"], d["description"], d["date"], d.get("auditorium"), d.get("sponsor"))
    )
    mysql.connection.commit()
    cur.close()
    return jsonify({"success": True})

# -------------------------------------------------
@app.route("/api/pending-events")
@token_required
@require_permission("approve_events")
def pending_events():
    cur = mysql.connection.cursor()
    cur.execute("SELECT id,title,description,date FROM events WHERE status='pending'")
    rows = cur.fetchall()
    cur.close()
    return jsonify([{
        "id": r[0], "title": r[1], "description": r[2], "date": r[3]
    } for r in rows])

# -------------------------------------------------
@app.route("/api/review-event/<int:id>", methods=["POST"])
@token_required
@require_permission("approve_events")
def review_event(id):
    action = request.get_json()["action"]
    status = "approved" if action == "approve" else "rejected"
    cur = mysql.connection.cursor()
    cur.execute("UPDATE events SET status=%s WHERE id=%s", (status, id))
    mysql.connection.commit()
    cur.close()
    return jsonify({"success": True})

# -------------------------------------------------
@app.route("/api/events/<int:id>", methods=["DELETE"])
@token_required
@require_permission("approve_events")
def delete_event(id):
    cur = mysql.connection.cursor()
    cur.execute("DELETE FROM events WHERE id=%s", (id,))
    mysql.connection.commit()
    cur.close()
    return jsonify({"success": True})

# -------------------------------------------------
# USERS (ADMIN ONLY)
@app.route("/api/users")
@token_required
@require_permission("manage_users")
def users():
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT u.id,u.name,u.email,u.role,
               p.view_events,p.propose_events,p.approve_events,p.manage_users
        FROM users u JOIN permissions p ON u.id=p.user_id
    """)
    rows = cur.fetchall()
    cur.close()

    return jsonify([{
        "id": r[0],
        "name": r[1],
        "email": r[2],
        "role": r[3],
        "permissions": {
            "view_events": bool(r[4]),
            "propose_events": bool(r[5]),
            "approve_events": bool(r[6]),
            "manage_users": bool(r[7]),
        }
    } for r in rows])

@app.route("/api/users/<int:id>/permissions", methods=["PUT"])
@token_required
@require_permission("manage_users")
def update_permissions(id):
    d = request.get_json()
    allowed = ["view_events", "propose_events", "approve_events", "manage_users"]
    if d["permission"] not in allowed:
        return jsonify({"success": False}), 400
    cur = mysql.connection.cursor()
    cur.execute(
        f"UPDATE permissions SET {d['permission']}=%s WHERE user_id=%s",
        (bool(d["value"]), id)
    )
    mysql.connection.commit()
    cur.close()
    return jsonify({"success": True})


#---------- UPDATE NAME AND EMAIL ------------

@app.route("/api/profile", methods=["PUT"])
@token_required
def update_profile():
    user = request.user

    data = request.get_json()
    name = data.get("name")
    email = data.get("email")

    if not name or not email:
        return jsonify({"success": False, "message": "Missing fields"}), 400

    cur = mysql.connection.cursor()
    cur.execute(
        "UPDATE users SET name=%s, email=%s WHERE id=%s",
        (name, email, user["id"]),
    )
    mysql.connection.commit()
    cur.close()
    
    new_user = {
        "id": user["id"],
        "name": name,
        "email": email,
        "role": user["role"]
    }   
    
    token = generate_token(new_user)

    return jsonify({
        "success": True,
        "token": token,
        "user": new_user
    })

#----------- CHANGE PASSWORD ------------

@app.route("/api/change-password", methods=["PUT"])
@token_required
def change_password():
    user = request.user

    data = request.get_json()
    old = data.get("oldPassword")
    new = data.get("newPassword")

    if not old or not new:
        return jsonify({"success": False}), 400

    old_hash = hashlib.sha256(old.encode()).hexdigest()
    new_hash = hashlib.sha256(new.encode()).hexdigest()

    cur = mysql.connection.cursor()
    cur.execute(
        "SELECT id FROM users WHERE id=%s AND password_hash=%s",
        (user["id"], old_hash),
    )

    if not cur.fetchone():
        cur.close()
        return jsonify({"success": False, "message": "Wrong password"}), 400

    cur.execute(
        "UPDATE users SET password_hash=%s WHERE id=%s",
        (new_hash, user["id"]),
    )
    mysql.connection.commit()
    cur.close()

    return jsonify({"success": True})

#------------- DELETE ACCOUNT -------------

@app.route("/api/delete-account", methods=["DELETE"])
@token_required
def delete_account():
    user = request.user

    cur = mysql.connection.cursor()
    cur.execute("DELETE FROM users WHERE id=%s", (user["id"],))
    mysql.connection.commit()
    cur.close()

    return jsonify({"success": True})


# -------------------------------------------------

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
