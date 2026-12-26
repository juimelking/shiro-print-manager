
function calculatePrice(data) {

    const expenses = [
        data.article,
        data.print,
        data.transport,
        data.packaging,
        data.electricity,
        data.labor,
        data.other
    ];

    // Vérifier les dépenses
    if (expenses.some(value => !Number.isFinite(value) || value < 0)) {
        throw new Error("Les dépenses doivent être des nombres positifs.");
    }

    const margin = Number(data.margin);
    const unexpected = Number(data.unexpected);
    const rounding = Number(data.rounding);

    if (
        !Number.isFinite(margin) ||
        margin < 0 ||
        margin >= 100 ||
        !Number.isFinite(unexpected) ||
        unexpected < 0 ||
        !Number.isFinite(rounding) ||
        rounding < 0
    ) {
        throw new Error("Vérifie les paramètres de calcul.");
    }

    // Addition des dépenses
    const productionCost = expenses.reduce(
        (total, value) => total + value,
        0
    );

    // Ajout des imprévus
    const unexpectedCost = productionCost * unexpected / 100;

    const totalCost = productionCost + unexpectedCost;

    // Calcul du prix selon la marge souhaitée
    const rawPrice = totalCost / (1 - margin / 100);

    // Arrondissement
    const sellingPrice = rounding > 0
        ? Math.ceil(rawPrice / rounding) * rounding
        : rawPrice;

    // Bénéfice
    const profit = sellingPrice - totalCost;

    // Marge réelle
    const realMargin = sellingPrice > 0
        ? (profit / sellingPrice) * 100
        : 0;

    return {
        productionCost,
        unexpectedCost,
        totalCost,
        rawPrice,
        sellingPrice,
        profit,
        realMargin
    };
}
