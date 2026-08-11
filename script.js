/**
 * Math Grapher - Script principal
 * Utilise function-plot pour tracer les fonctions mathematiques
 */

// Configuration par defaut du graphe
const DEFAULT_CONFIG = {
    target: '#graph',
    data: [],
    grid: true,
    yAxis: { domain: [-10, 10] },
    xAxis: { domain: [-10, 10] },
    disableZoom: false,
    tip: {
        renderer: function (x, y, index) {
            return `x: ${x.toFixed(2)}, y: ${y.toFixed(2)}`;
        }
    }
};

// Fonction pour afficher les erreurs
function showError(message) {
    const errorElement = document.getElementById('error-message');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    // Masquer l'erreur apres 5 secondes
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 5000);
}

// Fonction pour effacer les erreurs
function clearError() {
    document.getElementById('error-message').style.display = 'none';
}

// Fonction pour tracer le graphe
function plot() {
    const input = document.getElementById('function-input');
    const fn = input.value.trim();
    
    if (!fn) {
        showError('Veuillez entrer une fonction');
        return;
    }
    
    clearError();
    showLoading();
    
    // Verifier que functionPlot est disponible
    if (typeof functionPlot !== 'function') {
        hideLoading();
        showError('La bibliotheque function-plot n\'est pas chargee. Veuillez recharger la page.');
        console.error('functionPlot is not defined');
        return;
    }
    
    try {
        // Effacer le graphe précédent
        clearGraph();
        
        const config = { ...DEFAULT_CONFIG };
        config.data = [{
            fn: fn,
            color: '#FF0000',
            nSamples: 1000
        }];
        
        // Stocker l'instance du graphe
        currentPlot = functionPlot(config);
        
        // Mettre à jour le statut
        updateStatus(`Fonction: ${fn}`);
        
    } catch (error) {
        showError(`Erreur dans la fonction : ${error.message}`);
        console.error('Erreur function-plot:', error);
    } finally {
        hideLoading();
    }
}

// Variable pour stocker l'instance du graphe
let currentPlot = null;

// Fonction pour afficher le loading
function showLoading() {
    document.getElementById('loading-overlay').classList.add('show');
    updateStatus('Tracage en cours...');
}

// Fonction pour masquer le loading
function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('show');
    updateStatus('Prêt');
}

// Fonction pour mettre à jour le statut
function updateStatus(message) {
    document.getElementById('status-message').textContent = message;
}

// Fonction pour mettre à jour les coordonnées
function updateCoordinates(x, y) {
    if (x !== undefined && y !== undefined) {
        document.getElementById('coordinates').textContent = `x: ${x.toFixed(3)}, y: ${y.toFixed(3)}`;
    } else {
        document.getElementById('coordinates').textContent = '';
    }
}

// Fonction pour effacer le graphe
function clearGraph() {
    if (currentPlot) {
        currentPlot.remove();
        currentPlot = null;
    }
    updateCoordinates();
    updateStatus('Graphe effacé');
}

// Fonction pour reinitialiser le graphe
function resetGraph() {
    document.getElementById('function-input').value = 'x^2';
    clearError();
    plot();
}

// Charger les exemples
function loadExample(functionText) {
    document.getElementById('function-input').value = functionText;
    clearError();
    plot();
}

// Liste des fonctions pour l'autocompletion
const mathFunctions = [
    'sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(',
    'sinh(', 'cosh(', 'tanh(',
    'log(', 'ln(', 'exp(',
    'sqrt(', 'abs(', 'floor(', 'ceil(',
    'pow(', 'min(', 'max(',
    'pi', 'e'
];

// Liste des opérateurs et constantes pour l'autocompletion
const mathSymbols = [
    '^', '*', '/', '+', '-',
    '(', ')',
    ',',
    'x'
];

// Fonction pour afficher les suggestions d'autocompletion
function showAutocompleteSuggestions(filtered) {
    const suggestionsContainer = document.getElementById('autocomplete-suggestions');
    suggestionsContainer.innerHTML = '';
    
    if (filtered.length === 0) {
        suggestionsContainer.classList.remove('show');
        return;
    }
    
    filtered.forEach(item => {
        const div = document.createElement('div');
        div.textContent = item;
        div.addEventListener('click', () => {
            insertAtCursor(item);
            suggestionsContainer.classList.remove('show');
        });
        suggestionsContainer.appendChild(div);
    });
    
    suggestionsContainer.classList.add('show');
}

// Fonction pour obtenir la position du curseur
function getCursorPosition(input) {
    return input.selectionStart;
}

// Fonction pour insérer du texte à la position du curseur
function insertAtCursor(text) {
    const input = document.getElementById('function-input');
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const value = input.value;
    
    input.value = value.substring(0, start) + text + value.substring(end);
    input.selectionStart = input.selectionEnd = start + text.length;
    input.focus();
    
    // Recalculer les suggestions
    handleInputChange();
}

// Fonction pour gérer les changements dans l'input
function handleInputChange() {
    const input = document.getElementById('function-input');
    const text = input.value.substring(0, getCursorPosition(input));
    
    // Trouver le dernier mot (après le dernier espace ou opérateur)
    const lastSpace = Math.max(
        text.lastIndexOf(' '),
        text.lastIndexOf('+'),
        text.lastIndexOf('-'),
        text.lastIndexOf('*'),
        text.lastIndexOf('/'),
        text.lastIndexOf('('),
        text.lastIndexOf(')'),
        text.lastIndexOf(','),
        -1
    );
    
    const currentWord = text.substring(lastSpace + 1).toLowerCase();
    
    // Filtrer les suggestions
    const filtered = mathFunctions.filter(func => 
        func.toLowerCase().includes(currentWord)
    );
    
    // Ajouter les symboles si le mot est court
    if (currentWord.length <= 1) {
        mathSymbols.forEach(symbol => {
            if (symbol.toLowerCase().includes(currentWord) && !filtered.includes(symbol)) {
                filtered.push(symbol);
            }
        });
    }
    
    showAutocompleteSuggestions(filtered);
}

// Fonction pour masquer les suggestions
function hideAutocompleteSuggestions() {
    document.getElementById('autocomplete-suggestions').classList.remove('show');
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('function-input');
    
    // Auto-focus sur l'input
    input.focus();
    
    // Sélectionner tout le texte au focus
    input.addEventListener('focus', () => {
        input.select();
    });
    
    // Bouton Tracer
    document.getElementById('plot-button').addEventListener('click', plot);
    
    // Bouton Effacer
    document.getElementById('clear-button').addEventListener('click', clearGraph);
    
    // Bouton Reinitialiser
    document.getElementById('reset-button').addEventListener('click', resetGraph);
    
    // Tracer avec la touche Entrer
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            plot();
        }
    });
    
    // Autocompletion - écouteurs d'événements
    input.addEventListener('input', handleInputChange);
    input.addEventListener('keydown', (e) => {
        // Masquer les suggestions si on appuie sur Echap
        if (e.key === 'Escape') {
            hideAutocompleteSuggestions();
        }
        // Accepter la suggestion avec Tab
        if (e.key === 'Tab') {
            e.preventDefault();
            const suggestions = document.querySelectorAll('#autocomplete-suggestions div');
            if (suggestions.length > 0) {
                insertAtCursor(suggestions[0].textContent);
            }
        }
        // Masquer les suggestions avec les flèches
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            hideAutocompleteSuggestions();
        }
    });
    
    // Masquer les suggestions quand on clique ailleurs
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-with-suggestions')) {
            hideAutocompleteSuggestions();
        }
    });
    
    // Helper buttons - insérer les fonctions
    document.querySelectorAll('.helper-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            insertAtCursor(btn.dataset.insert);
            input.focus();
        });
    });
    
    // Boutons d'exemples
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const fn = btn.dataset.fn;
            loadExample(fn);
            input.focus();
        });
    });
    
    // Tracer le graphe par defaut
    plot();
});
