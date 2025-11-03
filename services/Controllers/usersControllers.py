from flask import Blueprint, jsonify, request
from Models.Model import Model

from tools.helper import trim_input, hash_password, check_password, is_valid_email


user_routes = Blueprint('user_routes', __name__)

@user_routes.route('/', methods=['GET'])
def list_users():
    try :
        modelInstence = Model()
        users = modelInstence.read('users')
        return jsonify(users), 200
    except Exception as e :
        return jsonify({"error": f"{str(e)}"}), 400

@user_routes.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try :
        modelInstence = Model()
        u = modelInstence.read('users', row_id=user_id)
        if not u:
            return jsonify({'error': 'Not found'}), 404
        return jsonify(u), 200
    except Exception as e :
        return jsonify({"error": f"{str(e)}"}), 400

@user_routes.route('/', methods=['POST'])
def create_user():
    try :    
        # data = request.form or request.json
        
        data = request.get_json() or {}
        
        data = trim_input(data)
        
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        if not all([username, email, password]):
            return jsonify({'error': 'username, email and password required'}), 400
        
        if not is_valid_email(email) : 
            return jsonify({'error' : 'invalid email'}), 400
        
        password = hash_password(password)
        
        modelInstence = Model()
        last = modelInstence.create('users', {'username': username, 'email': email, 'password': password})
        return jsonify({'id': last}), 201
    except Exception as e :
        return jsonify({"error": f"{str(e)}"}), 400
    
@user_routes.route('/login', methods=["POST"])
def login():
    try :
        modelInstence = Model()
        
        data = request.get_json() or {}
        
        data = trim_input(data)
        
        email = data.get('email')
        password = data.get('password')
        
        if not all([email, password]):
            return jsonify({'error': 'email and password required'}), 400
        
        u = modelInstence.read('users', where=f"email = '{email}'")
        u = u[0]
        if (check_password(password, u['password'])) : 
            return jsonify({"id" : u['id'], "username" : u['username']}), 200
        if not u:
            return jsonify({'error': 'Not found'}), 404
        return jsonify(u), 200
    except Exception as e :
        return jsonify({"error": f"{str(e)}"}), 400
    
    
@user_routes.route('/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        modelInstence = Model()
        affected = modelInstence.delete('users', user_id)
        if affected == 0:
            return jsonify({'error': 'Not found'}), 404
        return jsonify({'deleted': user_id}), 200
    except Exception as e :
        return jsonify({"error": f"{str(e)}"}), 400
    
@user_routes.route('/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    try:
        data = request.get_json() or {}

        username = data.get('username')
        email = data.get('email')
        password = data.get('password')

        if not any([username, email, password]):
            return jsonify({'error': 'At least one of username, email, or password is required'}), 400
        
        if email and not is_valid_email(email) : 
            return jsonify({'error' : 'invalid email'}), 400
        
        if password:
            password = hash_password(password)
        
        modelInstance = Model()

        user = modelInstance.read('users', row_id=user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404

        updated_data = {}
        if username:
            updated_data['username'] = username
        if email:
            updated_data['email'] = email
        if password:
            updated_data['password'] = password
        
        modelInstance = Model()

        test = modelInstance.update('users', user_id, updated_data)

        return jsonify({'message': 'User updated successfully'}), 200

    except Exception as e:
        return jsonify({"error": f"{str(e)}"}), 400
