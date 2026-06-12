// ========================================
// CURRENCY MODULE - CON NOMBRES ÚNICOS
// ========================================

// Tasas de cambio (NO usar exchangeRates para evitar conflictos)
const tasasCambio = {
    'USD': 1,
    'EUR': 0.92,
    'GBP': 0.79,
    'COP': 4000,
    'MXN': 17.5,
    'JPY': 150,
    'AUD': 1.48,
    'CAD': 1.37,
    'CHF': 0.89,
    'BRL': 5.0,
    'ARS': 850,
    'PEN': 3.75,
    'CLP': 850,
    'RUB': 85,
    'INR': 83,
    'CNY': 7.2,
    'KRW': 1350,
    'TRY': 32,
    'NZD': 1.62,
    'SEK': 10.5,
    'NOK': 10.5,
    'DKK': 6.9,
    'ZAR': 18.5,
    'ILS': 3.7,
    'AED': 3.67,
    'SAR': 3.75,
    'KWD': 0.31,
    'IQD': 1310,
    'EGP': 48,
    'NGN': 1480,
    'KES': 130,
    'TZS': 2600,
    'UGX': 3800,
    'VND': 25400,
    'THB': 36,
    'MYR': 4.7,
    'SGD': 1.35,
    'PHP': 56,
    'IDR': 16000,
    'HKD': 7.8,
    'TWD': 32,
    'EUR': 0.92,
    'GBP': 0.79
};

// Función de conversión (nombre único)
async function convertirMoneda(monto, desde, hasta) {
    // Validar entrada
    let cantidad = parseFloat(monto);
    if (isNaN(cantidad) || cantidad <= 0) {
        cantidad = 100;
    }
    
    const de = desde.toUpperCase();
    a = hasta.toUpperCase();
    
    // Si es la misma moneda
    if (de === a) return cantidad;
    
    const tasaDe = tasasCambio[de];
    const tasaA = tasasCambio[a];
    
    if (!tasaDe) return cantidad;
    if (!tasaA) return cantidad;
    
    // Convertir
    const resultado = (cantidad / tasaDe) * tasaA;
    
    return Math.round(resultado * 100) / 100;
}

// Exponer con nombre único para no colisionar
window.convertirMoneda = convertirMoneda;
window.tasasCambio = tasasCambio;

console.log('💰 Módulo de moneda cargado (sin conflictos)');