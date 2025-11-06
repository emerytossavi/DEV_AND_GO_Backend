import React, { PureComponent } from 'react';
import { Search, Loader2 } from 'lucide-react';
import SidebarComponent from '../../views/SidebarComponent';
//import '../../views/Style.css' // Dé-commentez si vous voulez charger les styles à partir d'un fichier externe.

const API_KEY = "AIzaSyDT_YsX0b8w8Apbm-1CoAATz22JwzC-XnE";
const SEARCH_ENGINE_ID = "e01385a0db6664c7b";

export class GoogleSearch extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      searchQuery: '',
      searchResults: null,
      isSearching: false,
      searchError: null,
    };
    this.handleGoogleSearch = this.handleGoogleSearch.bind(this);
    this.handleClickResult = this.handleClickResult.bind(this);
  }

  /**
   * @param {string} url L'URL de la source.
   */
  handleClickResult(url) {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  async handleGoogleSearch(e) {
    e.preventDefault();
    const { searchQuery } = this.state;

    if (!searchQuery.trim()) return;

    this.setState({
      searchResults: null,
      isSearching: true,
      searchError: null,
    });

    const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(searchQuery)}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status} `);
      }
      
      const data = await response.json();
      
      if (data && data.items) {
        this.setState({ searchResults: data.items });
      } else {
        this.setState({ searchResults: [] });
      }

    } catch (error) {
      console.error("Erreur lors de l'appel de l'API:", error);
      this.setState({
        searchError: `Une erreur est survenue lors de la recherche: ${error.message}`,
        searchResults: [],
      });
    } finally {
      this.setState({ isSearching: false });
    }
  }

  render() {
    const { searchQuery, searchResults, isSearching, searchError } = this.state;

    return (
      <div className="flex_container">
        <SidebarComponent/>
        <div className='main'>
          <div className="main_card">
            <h1 className="main_title">Outil de Recherche Web</h1>


            <form className="search-form" onSubmit={this.handleGoogleSearch}>
                <input
                type="text"
                placeholder="Entrez votre requête de recherche (Ex: 'Nouvelles économiques')"
                value={searchQuery}
                onChange={(e) => this.setState({ searchQuery: e.target.value })}
                className="search-input"
                />
                
                <button
                type="submit"
                className="search-submit-btn"
                disabled={!searchQuery.trim() || isSearching}
                >
                <Search size={18} style={{ marginRight: '0.25rem' }} />
                {isSearching ? 'Recherche...' : 'Rechercher'}
                </button>
            </form>


            {searchError && (
                <div className="error-message">{searchError}</div>
            )}

            {isSearching && (
                <div className="loading-indicator">
                <Loader2 className="animate-spin" size={24} />
                Recherche en cours...
                </div>
            )}

            {!isSearching && searchResults && (
                <div className="results-list-container">
                <h2 className="results-title">
                    {searchResults.length} Résultat(s) trouvé(s) pour "{searchQuery}"
                </h2>

                <div className="results-list">
                    {searchResults.length > 0 ? (
                    searchResults.map((result, index) => (
                        <div 
                        key={index} 
                        className="result-card" 
                        onClick={() => this.handleClickResult(result.link)}
                        role="link"
                        tabIndex="0"
                        aria-label={`Ouvrir le lien : ${result.title}`}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                this.handleClickResult(result.link);
                            }
                        }}
                        >
                        <h3 className="result-title">
                            <a href={result.link} target="_blank" rel="noopener noreferrer">{result.title}</a>
                        </h3>
                        <p className="result-snippet" dangerouslySetInnerHTML={{__html: result.htmlSnippet}}></p>
                        <p className="result-source">Source: {new URL(result.link).hostname}</p>
                        </div>
                    ))
                    ) : (
                    <div className="no-results">
                        Aucun résultat pertinent trouvé.
                    </div>
                    )}
                </div>
                </div>
            )}
            </div>

            </div>
      </div>
    );
  }
}

export default GoogleSearch;