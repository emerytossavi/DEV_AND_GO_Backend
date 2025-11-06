import React, { PureComponent } from 'react';
import { Link } from 'react-router-dom';
import './Style.css';

export class Home extends PureComponent {
  render() {
    return (
    <div className='nav_buttons'>
        <h1>Bienvenue sur Corp~Dev</h1>
        <Link to="/login">Se connecter</Link>
        <Link to="/register">S'inscrire</Link>
    </div>
  );
  }
}

export default Home