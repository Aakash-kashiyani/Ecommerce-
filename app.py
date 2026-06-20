from flask import Flask, jsonify, render_template, request, session
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, current_user, login_required
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import os
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///ecommerce.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
CORS(app)

# Database Models
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    orders = db.relationship('Order', backref='user', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    price = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)
    image = db.Column(db.String(500))
    order_items = db.relationship('OrderItem', backref='product', lazy=True)

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    total = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')

class OrderItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('order.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('product.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Initialize database with default products
def init_db():
    with app.app_context():
        db.create_all()
        if Product.query.first() is None:
            products = [
                Product(
                    name="Wireless Headphones",
                    price=79.99,
                    description="Comfortable over-ear wireless headphones with noise cancellation.",
                    image="https://images.unsplash.com/photo-1517816743773-6e0fd518b4a6?auto=format&fit=crop&w=800&q=80"
                ),
                Product(
                    name="Smart Watch",
                    price=129.99,
                    description="Track your health, messages, and workouts with a sleek smartwatch.",
                    image="https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=800&q=80"
                ),
                Product(
                    name="Gaming Keyboard",
                    price=59.99,
                    description="RGB mechanical keyboard built for speed and durability.",
                    image="https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=800&q=80"
                ),
                Product(
                    name="Laptop Backpack",
                    price=49.99,
                    description="Durable and water-resistant backpack with padded laptop compartment.",
                    image="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
                )
            ]
            db.session.add_all(products)
            db.session.commit()

# Routes
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/user", methods=["GET"])
def get_user():
    if current_user.is_authenticated:
        return jsonify({
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email
        })
    return jsonify({"error": "Not authenticated"}), 401

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    if not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing fields"}), 400

    if User.query.filter_by(username=data['username']).first():
        return jsonify({"error": "Username already exists"}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({"error": "Email already exists"}), 400

    user = User(username=data['username'], email=data['email'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    login_user(user)
    return jsonify({"message": "Registered successfully", "user": {"id": user.id, "username": user.username}})

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(username=data.get('username')).first()

    if user and user.check_password(data.get('password', '')):
        login_user(user)
        return jsonify({"message": "Logged in successfully", "user": {"id": user.id, "username": user.username}})

    return jsonify({"error": "Invalid credentials"}), 401

@app.route("/api/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out successfully"})

@app.route("/api/products")
def get_products():
    products = Product.query.all()
    return jsonify([{
        "id": p.id,
        "name": p.name,
        "price": p.price,
        "description": p.description,
        "image": p.image
    } for p in products])

@app.route("/api/checkout", methods=["POST"])
@login_required
def checkout():
    data = request.get_json() or {}
    items = data.get("items", [])

    if not items:
        return jsonify({"error": "Cart is empty"}), 400

    order = Order(user_id=current_user.id, total=0)
    total = 0

    for item in items:
        product = Product.query.get(item.get('id'))
        if not product:
            continue
        quantity = item.get('quantity', 1)
        order_item = OrderItem(product_id=product.id, quantity=quantity, price=product.price)
        order.items.append(order_item)
        total += product.price * quantity

    order.total = total
    db.session.add(order)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Order placed successfully!",
        "order": {
            "id": order.id,
            "items": len(order.items),
            "total": round(total, 2)
        }
    })

@app.route("/api/orders")
@login_required
def get_orders():
    orders = Order.query.filter_by(user_id=current_user.id).all()
    return jsonify([{
        "id": o.id,
        "total": o.total,
        "created_at": o.created_at.isoformat(),
        "items": len(o.items)
    } for o in orders])

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
