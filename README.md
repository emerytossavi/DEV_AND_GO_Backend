# Dashboard

To run this project, you need 2 running apps.

## Services

It's built with Flask (a python framework)

##### Install environment first :

```bash
cd services
python3 -m venv venv
source ./venv/bin/activate
python3 pip install requirement.txt
```

##### Run the app

```bash
cd services
source ./venv/bin/activate
export FLASK_APP=app.py export FLASK_DEBUG=true
flask run
```


## Auth

It's also built with Flask

##### Install environment first :

```bash
cd auth
python3 -m venv venv
source ./venv/bin/activate
python3 pip install requirement.txt
```


##### Run the app

```bash
cd auth
source ./venv/bin/activate
export FLASK_APP=app.py export FLASK_DEBUG=true
flask run -p 5001
```


## Dashboard

##### Run the app

```bash
cd dashboard
npm start
```