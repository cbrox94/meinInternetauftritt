// Gemeinsame Helfer für Website (js/app.js) und Lebenslauf (js/lebenslauf.js)

/** '2026-10' → '10/2026' */
function formatMonth(ym) {
    const [year, month] = ym.split('-');
    return `${month}/${year}`;
}

/** Zeitraum 'MM/JJJJ – MM/JJJJ' bzw. 'seit MM/JJJJ' */
function formatRange(from, to) {
    return to ? `${formatMonth(from)} – ${formatMonth(to)}` : `seit ${formatMonth(from)}`;
}

/** Erzeugt ein DOM-Element (Texte immer als Textknoten, nie per innerHTML) */
function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'data') Object.assign(node.dataset, value);
        else node.setAttribute(key, value === true ? '' : value);
    });
    children.flat(Infinity).forEach((child) => {
        if (child !== null && child !== undefined && child !== false) node.append(child);
    });
    return node;
}
