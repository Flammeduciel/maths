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
    
    // Verifier que functionPlot est disponible
    if (typeof functionPlot !== 'function') {
        showError('La bibliotheque function-plot ne est pas chargee. Veuillez recharger la page.');
        console.error('functionPlot is not defined');
        return;
    }
    
    try {
        const config = { ...DEFAULT_CONFIG };
        config.data = [{
            fn: fn,
            color: '#000000',
            nSamples: 1000
        }];
        
        functionPlot(config);
    } catch (error) {
        showError(`Erreur dans la fonction : ${error.message}`);
        console.error('Erreur function-plot:', error);
    }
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

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // Bouton Tracer
    document.getElementById('plot-button').addEventListener('click', plot);
    
    // Bouton Reinitialiser
    document.getElementById('reset-button').addEventListener('click', resetGraph);
    
    // Tracer avec la touche Entrer
    document.getElementById('function-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            plot();
        }
    });
    
    // Boutons d'exemples
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const fn = btn.dataset.fn;
            loadExample(fn);
        });
    });
    
    // Tracer le graphe par defaut
    plot();
});
