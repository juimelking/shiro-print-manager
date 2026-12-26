console.log("Moteur de calcul :", typeof calculatePrice);

// Éléments de navigation et d'en-tête
const links = document.querySelectorAll("[data-page]");
const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");
const pageSections = document.querySelectorAll(".page");
const startButton = document.getElementById("startButton");

// Titres et descriptions de chaque page
const pages = {
    dashboard: {
        title: "Tableau de bord",
        description: "Bienvenue dans ton espace de gestion."
    },
    calculator: {
        title: "Calculateur",
        description: "Calcule tes coûts et tes prix de vente."
    },
    products: {
        title: "Produits",
        description: "Gère ton catalogue de produits."
    },
    stocks: {
        title: "Stocks",
        description: "Gère tes matières premières."
    },
    orders: {
        title: "Commandes",
        description: "Suis les commandes de tes clients."
    },
    documents: {
        title: "Factures & reçus",
        description: "Crée et conserve tes documents commerciaux."
    },
    history: {
        title: "Historique",
        description: "Retrouve tes anciennes opérations."
    },
    prices: {
        title: "Tarifs",
        description: "Prépare tes grilles tarifaires."
    }
};

// Fonction pour changer de page sans détruire le HTML
function showPage(page) {
    const data = pages[page];
    const targetSection = document.getElementById(`page-${page}`);

    if (!data || !targetSection) return;

    // 1. Mettre à jour uniquement le texte du header
    pageTitle.textContent = data.title;
    pageDescription.textContent = data.description;

    // 2. Cacher toutes les pages et afficher celle demandée
    pageSections.forEach(section => {
        section.classList.remove("active");
    });
    targetSection.classList.add("active");

    // 3. Mettre à jour le lien actif dans le menu
    links.forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });
}

// Écouter les clics sur le menu
links.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

// Bouton "Commencer un calcul" sur le tableau de bord
if (startButton) {
    startButton.addEventListener("click", () => {
        showPage("calculator");
    });
}

// Gestion du formulaire du calculateur
const calculatorForm = document.getElementById("calculatorForm");

if (calculatorForm) {
    calculatorForm.addEventListener("submit", event => {
        event.preventDefault();

        const getValue = id => Number(document.getElementById(id).value);

        const data = {
            article: getValue("article"),
            print: getValue("print"),
            transport: getValue("transport"),
            packaging: getValue("packaging"),
            electricity: getValue("electricity"),
            labor: getValue("labor"),
            other: getValue("other"),
            unexpected: getValue("unexpected"),
            margin: getValue("margin"),
            rounding: getValue("rounding")
        };

        try {
            const result = calculatePrice(data);
            const productName = document.getElementById("productName").value.trim() || "Produit sans nom";
            addToHistory(productName, result);

            document.getElementById("calculationResult").innerHTML = `
                <h2>Résultats du calcul</h2>

                <p>Coût de fabrication :
                    ${Math.round(result.productionCost).toLocaleString("fr-FR")} FCFA
                </p>

                <p>Coût des imprévus :
                    ${Math.round(result.unexpectedCost).toLocaleString("fr-FR")} FCFA
                </p>

                <p>Coût de revient :
                    ${Math.round(result.totalCost).toLocaleString("fr-FR")} FCFA
                </p>

                <h2>Prix conseillé :
                    ${Math.round(result.sellingPrice).toLocaleString("fr-FR")} FCFA
                </h2>

                <p>Bénéfice :
                    ${Math.round(result.profit).toLocaleString("fr-FR")} FCFA
                </p>

                <p>Marge réelle :
                    ${result.realMargin.toFixed(1)} %
                </p>
            `;
        } catch (error) {
            alert(error.message);
        }
    });
}
// =====================================
// HISTORIQUE & SAUVEGARDE (localStorage)
// =====================================

const HISTORY_KEY = "shiro_print_history";
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// Charger l'historique sauvegardé (ou un tableau vide s'il n'existe pas encore)
let calculationHistory = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

// Enregistrer le tableau dans localStorage
function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(calculationHistory));
}

// Afficher l'historique dans la page
function renderHistory() {
    if (!historyList) return;

    if (calculationHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty">
                <p>Aucun calcul enregistré pour le moment.</p>
                <small>Tes prochains calculs apparaîtront ici automatiquement.</small>
            </div>
        `;
        return;
    }

    historyList.innerHTML = calculationHistory.map(item => `
        <div class="stat-card" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${item.productName}</strong>
                <p style="font-size: 12px; color: #888; margin-top: 4px;">
                    ${item.date} • Coût : ${Math.round(item.totalCost).toLocaleString("fr-FR")} FCFA
                    • Bénéfice : ${Math.round(item.profit).toLocaleString("fr-FR")} FCFA
                    (${item.realMargin.toFixed(1)} %)
                </p>
            </div>
            <div style="text-align: right;">
                <strong style="color: #41364f;">
                    ${Math.round(item.sellingPrice).toLocaleString("fr-FR")} FCFA
                </strong>
                <br>
                <button type="button" onclick="deleteHistoryItem(${item.id})" style="margin-top: 8px; padding: 6px 10px; font-size: 12px; background: #eee; color: #333;">
                    Supprimer
                </button>
            </div>
        </div>
    `).join("");
}

// Ajouter un nouveau calcul à l'historique
function addToHistory(productName, result) {
    const entry = {
        id: Date.now(),
        date: new Date().toLocaleDateString("fr-FR"),
        productName: productName,
        totalCost: result.totalCost,
        sellingPrice: result.sellingPrice,
        profit: result.profit,
        realMargin: result.realMargin
    };

    // unshift() ajoute l'élément au tout début de la liste (le plus récent en haut)
    calculationHistory.unshift(entry);
    saveHistory();
    renderHistory();
}

// Supprimer un seul calcul
function deleteHistoryItem(id) {
    calculationHistory = calculationHistory.filter(item => item.id !== id);
    saveHistory();
    renderHistory();
}

// Bouton "Tout effacer"
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
        if (calculationHistory.length === 0) return;
        if (confirm("Voulez-vous vraiment effacer tout l'historique ?")) {
            calculationHistory = [];
            saveHistory();
            renderHistory();
        }
    });
}

// Afficher l'historique dès l'ouverture de l'application
renderHistory();
// =====================================
// TABLEAU DE BORD (Activité récente)
// =====================================

const recentActivity = document.getElementById("recentActivity");
const profitStat = document.getElementById("profit");
const productsStat = document.getElementById("products");

function renderDashboard() {
    // 1. Nombre de calculs/produits enregistrés
    if (productsStat) {
        productsStat.textContent = calculationHistory.length;
    }

    // 2. Total des bénéfices estimés
    if (profitStat) {
        const totalProfit = calculationHistory.reduce(
            (sum, item) => sum + item.profit,
            0
        );
        profitStat.textContent = `${Math.round(totalProfit).toLocaleString("fr-FR")} FCFA`;
    }

    // 3. Les 3 derniers calculs dans "Activité récente"
    if (!recentActivity) return;

    if (calculationHistory.length === 0) {
        recentActivity.innerHTML = `
            <div class="empty">
                <p>Aucune activité pour le moment.</p>
                <small>Tes prochaines opérations apparaîtront ici.</small>
            </div>
        `;
        return;
    }

    const latest = calculationHistory.slice(0, 3);
    recentActivity.innerHTML = latest.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #eee;">
            <div>
                <strong>${item.productName}</strong>
                <small style="display: block; color: #888;">${item.date}</small>
            </div>
            <strong style="color: #41364f;">
                ${Math.round(item.sellingPrice).toLocaleString("fr-FR")} FCFA
            </strong>
        </div>
    `).join("");
    renderDashboard();
}