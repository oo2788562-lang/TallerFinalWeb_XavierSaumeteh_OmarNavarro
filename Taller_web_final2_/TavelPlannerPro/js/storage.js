// ========================================
// STORAGE MODULE - LocalStorage Management
// ========================================

const STORAGE_KEYS = {
    USER: 'travel_user',
    AUTH: 'travel_auth',
    FAVORITE_COUNTRIES: 'favorite_countries',
    FAVORITE_ATTRACTIONS: 'favorite_attractions',
    HISTORY: 'search_history',
    THEME: 'theme_preference'
};

// ==================== USER ====================
function saveUser(userData) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
}

function getUser() {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
}

function saveAuth(isAuthenticated) {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(!!isAuthenticated));
}

function getAuth() {
    const auth = localStorage.getItem(STORAGE_KEYS.AUTH);
    return auth ? JSON.parse(auth) : false;
}

function clearAuth() {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
}

function removeUser() {
    localStorage.removeItem(STORAGE_KEYS.USER);
    clearAuth();
}

function authenticateUser(email, password) {
    const user = getUser();
    return user && user.email === email && user.password === password;
}

function clearFavoriteCountries() {
    localStorage.removeItem(STORAGE_KEYS.FAVORITE_COUNTRIES);
}

function clearFavoriteAttractions() {
    localStorage.removeItem(STORAGE_KEYS.FAVORITE_ATTRACTIONS);
}

function isFirstVisit() {
    return !getUser();
}

// ==================== FAVORITE COUNTRIES ====================
function getFavoriteCountries() {
    const favs = localStorage.getItem(STORAGE_KEYS.FAVORITE_COUNTRIES);
    return favs ? JSON.parse(favs) : [];
}

function addFavoriteCountry(country) {
    const favorites = getFavoriteCountries();
    if (!favorites.some(fav => fav.name === country.name)) {
        favorites.push({ name: country.name, flag: country.flag });
        localStorage.setItem(STORAGE_KEYS.FAVORITE_COUNTRIES, JSON.stringify(favorites));
        return true;
    }
    return false;
}

function removeFavoriteCountry(countryName) {
    let favorites = getFavoriteCountries();
    favorites = favorites.filter(fav => fav.name !== countryName);
    localStorage.setItem(STORAGE_KEYS.FAVORITE_COUNTRIES, JSON.stringify(favorites));
}

function isCountryFavorite(countryName) {
    return getFavoriteCountries().some(fav => fav.name === countryName);
}

// ==================== FAVORITE ATTRACTIONS ====================
function getFavoriteAttractions() {
    const favs = localStorage.getItem(STORAGE_KEYS.FAVORITE_ATTRACTIONS);
    return favs ? JSON.parse(favs) : [];
}

function addFavoriteAttraction(attraction) {
    const favorites = getFavoriteAttractions();
    if (!favorites.some(fav => fav.name === attraction.name && fav.country === attraction.country)) {
        favorites.push(attraction);
        localStorage.setItem(STORAGE_KEYS.FAVORITE_ATTRACTIONS, JSON.stringify(favorites));
        return true;
    }
    return false;
}

function removeFavoriteAttraction(attractionName, countryName) {
    let favorites = getFavoriteAttractions();
    favorites = favorites.filter(fav => !(fav.name === attractionName && fav.country === countryName));
    localStorage.setItem(STORAGE_KEYS.FAVORITE_ATTRACTIONS, JSON.stringify(favorites));
}

function isAttractionFavorite(attractionName, countryName) {
    return getFavoriteAttractions().some(fav => fav.name === attractionName && fav.country === countryName);
}

// ==================== HISTORY ====================
function getSearchHistory() {
    const history = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return history ? JSON.parse(history) : [];
}

function addToHistory(countryName) {
    const history = getSearchHistory();
    const newEntry = {
        country: countryName,
        date: new Date().toLocaleDateString('es-ES'),
        time: new Date().toLocaleTimeString('es-ES'),
        timestamp: Date.now()
    };
    
    if (history.length === 0 || history[0].country !== countryName) {
        history.unshift(newEntry);
        if (history.length > 20) history.pop();
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    }
}

function clearHistory() {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
}

// ==================== THEME ====================
function getThemePreference() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
}

function setThemePreference(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

// ==================== DASHBOARD STATS ====================
function getDashboardStats() {
    const history = getSearchHistory();
    const uniqueCountries = [...new Set(history.map(h => h.country))];
    return {
        totalQueries: history.length,
        uniqueCountries: uniqueCountries.length,
        favoriteCountries: getFavoriteCountries().length,
        favoriteAttractions: getFavoriteAttractions().length
    };
}