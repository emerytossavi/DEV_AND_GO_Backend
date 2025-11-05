from flask import Flask, render_template, redirect
import requests


client = Flask(__name__)
BASE_URL = "http://127.0.0.1:5000"

@client.route('/')
def home_client():
    response = requests.get(f"{BASE_URL}/user")
    return render_template('dashboard.html', users = response.json()), 200

@client.route('/profile/<int:user_id>')
def one_client(user_id):
    response = requests.get(f"{BASE_URL}/user/{user_id}")
    return render_template('profile.html', user = response.json()), 200

@client.route('/delete/<int:user_id>', methods=['POST'])
def delete_client(user_id):
    requests.delete(f"{BASE_URL}/user/{user_id}")
    return redirect('/')
    
if __name__ == '__main__':
    client.run(debug=True, host='127.0.0.1', port=3000)
