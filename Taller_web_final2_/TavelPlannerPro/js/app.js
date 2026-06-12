// ========================================
// APP MODULE - VERSIÓN CORREGIDA
// ========================================

let currentCountry = null;
let currentAttractions = [];

// DOM Elements
const registerModal = document.getElementById('registerModal');
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const showRegisterSectionBtn = document.getElementById('showRegisterSection');
const showLoginSectionBtn = document.getElementById('showLoginSection');
const logoutBtn = document.getElementById('logoutBtn');
const deleteAccountBtn = document.getElementById('deleteAccountBtn');
const authMessage = document.getElementById('authMessage');
const searchInput = document.getElementById('countrySearch');
const searchBtn = document.getElementById('searchBtn');
const themeSwitch = document.getElementById('themeSwitch');
const loader = document.getElementById('loader');

function showLoader() {
    if (loader) loader.classList.add('active');
}

function hideLoader() {
    if (loader) loader.classList.remove('active');
}

// ==================== USER REGISTRATION ====================
function checkUserRegistration() {
    const user = getUser();
    const authenticated = getAuth();
    if (!user) {
        toggleAuthSection(false);
        showAuthModal();
    } else if (!authenticated) {
        toggleAuthSection(true);
        showAuthModal();
    } else {
        hideAuthModal();
        updateDashboardUI(user.name);
        showWelcomeMessage(user.name);
    }
    updateAuthControls();
}

function showWelcomeMessage(userName) {
    const toast = document.createElement('div');
    toast.className = 'welcome-toast';
    toast.innerHTML = `<i class="fas fa-smile-wink"></i> ✈️ ¡Bienvenido nuevamente, ${userName}!`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function toggleAuthSection(showLogin) {
    if (showLogin) {
        registerForm?.classList.add('hidden');
        loginForm?.classList.remove('hidden');
        showRegisterSectionBtn?.classList.remove('active');
        showLoginSectionBtn?.classList.add('active');
        if (authMessage) authMessage.textContent = 'Ingresa con tu correo y contraseña para continuar.';
    } else {
        registerForm?.classList.remove('hidden');
        loginForm?.classList.add('hidden');
        showRegisterSectionBtn?.classList.add('active');
        showLoginSectionBtn?.classList.remove('active');
        if (authMessage) authMessage.textContent = 'Regístrate con tu correo y contraseña para guardar favoritos.';
    }
}

function showAuthModal() {
    registerModal?.classList.remove('hidden');
}

function hideAuthModal() {
    registerModal?.classList.add('hidden');
}

function updateAuthControls() {
    const authenticated = getAuth();
    if (authenticated) {
        logoutBtn?.classList.remove('hidden');
        deleteAccountBtn?.classList.remove('hidden');
    } else {
        logoutBtn?.classList.add('hidden');
        deleteAccountBtn?.classList.add('hidden');
    }
}

if (showRegisterSectionBtn) {
    showRegisterSectionBtn.addEventListener('click', () => toggleAuthSection(false));
}

if (showLoginSectionBtn) {
    showLoginSectionBtn.addEventListener('click', () => toggleAuthSection(true));
}

if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('userName').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const password = document.getElementById('userPassword').value.trim();
        const country = document.getElementById('userCountry').value.trim();
        
        if (name && email && password && country) {
            saveUser({ name, email, password, country });
            saveAuth(true);
            hideAuthModal();
            updateDashboardUI(name);
            updateAuthControls();
            showWelcomeMessage(name);
        } else {
            alert('⚠️ Completa todos los campos');
        }
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        if (!email || !password) {
            alert('⚠️ Completa ambos campos para iniciar sesión');
            return;
        }

        if (authenticateUser(email, password)) {
            saveAuth(true);
            hideAuthModal();
            updateAuthControls();
            const user = getUser();
            updateDashboardUI(user?.name || '');
            showWelcomeMessage(user?.name || 'Viajero');
        } else {
            alert('❌ Correo o contraseña incorrecta');
        }
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        clearAuth();
        updateAuthControls();
        showAuthModal();
        toggleAuthSection(true);
    });
}

if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener('click', () => {
        const confirmation = confirm('¿Estás seguro de eliminar tu cuenta? Se borrarán tus favoritos y tu historial.');
        if (!confirmation) return;
        removeUser();
        clearFavoriteCountries();
        clearFavoriteAttractions();
        clearHistory();
        updateFavoritesList();
        updateHistoryList();
        updateFavAttractionsList();
        updateDashboardUI('');
        showAuthModal();
        toggleAuthSection(false);
    });
}
// ==================== CURRENCY CONVERSION ====================
const btnConvertir = document.getElementById('convertBtn');
if (btnConvertir) {
    btnConvertir.addEventListener('click', async function(e) {
        e.preventDefault();
        
        if (!currentCountry) {
            const divResultado = document.getElementById('conversionResult');
            if (divResultado) {
                divResultado.style.display = 'block';
                divResultado.innerHTML = '<p style="color: #ef4444;">⚠️ Primero busca un país</p>';
                setTimeout(() => divResultado.style.display = 'none', 3000);
            }
            return;
        }
        
        const inputCantidad = document.getElementById('amountInput');
        const selectDesde = document.getElementById('fromCurrency');
        const inputHasta = document.getElementById('toCurrency');
        
        let cantidad = parseFloat(inputCantidad?.value || 100);
        const desde = selectDesde?.value || 'USD';
        let hasta = inputHasta?.value || '';
        
        if (!hasta || hasta === 'undefined' || hasta === '') {
            hasta = currentCountry.currencyCode || currentCountry.code || 'USD';
        }
        
        if (isNaN(cantidad) || cantidad <= 0) {
            cantidad = 100;
        }
        
        const divResultado = document.getElementById('conversionResult');
        divResultado.style.display = 'block';
        divResultado.innerHTML = '<p><i class="fas fa-spinner fa-spin"></i> Convirtiendo...</p>';
        
        try {
            // Usar la nueva función convertirMoneda
            const resultado = await convertirMoneda(cantidad, desde, hasta);
            
            divResultado.innerHTML = `
                <div style="text-align: center; padding: 10px;">
                    <i class="fas fa-chart-line" style="font-size: 1.5rem; color: #10b981;"></i>
                    <p style="margin: 10px 0;">
                        ${cantidad.toLocaleString()} ${desde} = 
                        <strong style="font-size: 1.3rem; color: #f59e0b;">${resultado.toFixed(2)} ${hasta}</strong>
                    </p>
                    <small>💱 Tasa: 1 ${desde} = ${(resultado/cantidad).toFixed(4)} ${hasta}</small>
                </div>
            `;
        } catch (error) {
            divResultado.innerHTML = `<p style="color: #ef4444;">❌ Error en conversión</p>`;
        }
    });
}

// ==================== THEME ====================
function initTheme() {
    const savedTheme = getThemePreference();
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        if (themeSwitch) themeSwitch.checked = true;
    }
}

if (themeSwitch) {
    themeSwitch.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.setAttribute('data-theme', 'dark');
            setThemePreference('dark');
        } else {
            document.body.setAttribute('data-theme', 'light');
            setThemePreference('light');
        }
    });
}

// ==================== DASHBOARD ====================
function updateDashboardUI(userName) {
    const stats = getDashboardStats();
    document.getElementById('dashboardUserName').textContent = userName?.split(' ')[0] || 'Viajero';
    document.getElementById('dashboardQueries').textContent = stats.uniqueCountries;
    document.getElementById('dashboardFavCountries').textContent = stats.favoriteCountries;
    document.getElementById('dashboardFavAttractions').textContent = stats.favoriteAttractions;
}

// ==================== FAVORITES ====================
function updateFavoritesList() {
    const favorites = getFavoriteCountries();
    const container = document.getElementById('favoritesList');
    
    if (!container) return;
    
    if (favorites.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-heart-broken"></i><p>No hay destinos favoritos</p></div>';
        return;
    }
    
    container.innerHTML = favorites.map(fav => `
        <div class="favorite-item" data-country="${fav.name}" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid var(--border-color); cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${fav.flag}" style="width: 30px; height: 20px; object-fit: cover; border-radius: 4px;" 
                     onerror="this.src='https://placehold.co/30x20/3b82f6/white?text=🏳️'">
                <span>${fav.name}</span>
            </div>
            <button class="delete-fav" data-country="${fav.name}" style="background: none; border: none; color: #ef4444; cursor: pointer;">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `).join('');
    
    document.querySelectorAll('.favorite-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.delete-fav')) {
                const country = item.dataset.country;
                if (country) {
                    searchInput.value = country;
                    searchDestination();
                }
            }
        });
    });
    
    document.querySelectorAll('.delete-fav').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const country = btn.dataset.country;
            removeFavoriteCountry(country);
            updateFavoritesList();
            updateDashboardUI(getUser()?.name || '');
        });
    });
}

// ==================== HISTORY ====================
function updateHistoryList() {
    const history = getSearchHistory();
    const container = document.getElementById('historyList');
    
    if (!container) return;
    
    if (history.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-search"></i><p>No hay consultas recientes</p></div>';
        return;
    }
    
    container.innerHTML = history.map(h => `
        <div class="history-item" data-country="${h.country}" style="display: flex; align-items: center; gap: 10px; padding: 10px; cursor: pointer; border-bottom: 1px solid var(--border-color);">
            <i class="fas fa-search-location"></i>
            <div style="flex: 1;">
                <strong>${h.country}</strong><br>
                <small>${h.date} - ${h.time}</small>
            </div>
            <i class="fas fa-chevron-right"></i>
        </div>
    `).join('');
    
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const country = item.dataset.country;
            if (country) {
                searchInput.value = country;
                searchDestination();
            }
        });
    });
}

document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
    clearHistory();
    updateHistoryList();
    updateDashboardUI(getUser()?.name || '');
});

function updateFavAttractionsList() {
    const favorites = getFavoriteAttractions();
    const container = document.getElementById('favAttractionsList');

    if (!container) return;

    if (favorites.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-star-of-life"></i><p>No hay atracciones favoritas</p><small>Guarda atracciones durante tu búsqueda</small></div>';
        return;
    }

    container.innerHTML = favorites.map(fav => `
        <div class="fav-card" style="background: var(--bg-tertiary); border-radius: 18px; padding: 15px; display: grid; gap: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.08);">
            <img src="${fav.image}" alt="${fav.name}" style="width: 100%; height: 170px; object-fit: cover; border-radius: 16px;">
            <div>
                <strong>${fav.name}</strong>
                <p style="font-size: 0.95rem; color: var(--text-secondary); margin: 8px 0 0;">${fav.country}</p>
            </div>
            <button class="btn-secondary btn-small remove-attraction-btn" data-name="${fav.name}" data-country="${fav.country}" style="width: 100%;">Eliminar atracción</button>
        </div>
    `).join('');

    document.querySelectorAll('.remove-attraction-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const attractionName = btn.dataset.name;
            const attractionCountry = btn.dataset.country;
            removeFavoriteAttraction(attractionName, attractionCountry);
            updateFavAttractionsList();
            updateDashboardUI(getUser()?.name || '');
        });
    });
}

// ==================== FAVORITE ATTRACTIONS ====================
// ==================== ATTRACTIONS DISPLAY ====================
function displayAttractions(attractions, countryName) {
    const container = document.getElementById('attractionsList');
    if (!container) {
        console.error('No se encontró el contenedor');
        return;
    }
    
    console.log('Mostrando atracciones:', attractions);
    
    if (!attractions || attractions.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:40px;"><p>❌ No hay atracciones disponibles</p></div>';
        return;
    }
    
    const maxDisplay = 5;
    let html = '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">';
    
    for (let i = 0; i < Math.min(attractions.length, maxDisplay); i++) {
        const att = attractions[i];
        const imageUrl = att.image || 'https://placehold.co/400x250/3b82f6/ffffff?text=Imagen+no+disponible';
        html += `
            <div style="background: var(--bg-tertiary); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <img src="${imageUrl}" alt="${att.name}" style="width: 100%; height: 160px; object-fit: cover;" onerror="this.onerror=null;this.src='https://placehold.co/400x250/3b82f6/ffffff?text=Imagen+no+disponible';">
                <div style="padding: 15px;">
                    <span style="display: inline-block; background: #3b82f6; color: white; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600;">${att.category}</span>
                    <h4 style="margin: 12px 0 8px 0; font-size: 1.1rem;">${att.name}</h4>
                    <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.4;">${att.description}</p>
                    <button onclick="window.guardarAtraccionFav('${att.name}', '${countryName}')" 
                            style="margin-top: 12px; width: 100%; padding: 8px; border-radius: 30px; background: #f59e0b; color: white; border: none; cursor: pointer; font-weight: 500;">
                        ⭐ Guardar atracción
                    </button>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

// Función global para guardar atracciones
window.guardarAtraccionFav = function(nombre, pais) {
    if (!getAuth()) {
        alert('⚠️ Debes iniciar sesión para guardar atracciones en favoritos.');
        showAuthModal();
        toggleAuthSection(true);
        return;
    }

    const atraccion = {
        name: nombre,
        country: pais,
        category: "Atracción Turística",
        description: `Lugar emblemático para visitar en ${pais}.`,
        image: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250' viewBox='0 0 400 250'%3E%3Crect width='400' height='250' fill='%233b82f6'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='white' font-size='60'%3E📍%3C/text%3E%3Ctext x='50%25' y='75%25' text-anchor='middle' fill='white' font-size='20'%3E${encodeURIComponent(nombre)}%3C/text%3E%3C/svg%3E`
    };
    
    addFavoriteAttraction(atraccion);
    updateFavAttractionsList();
    updateDashboardUI(getUser()?.name || '');
    alert(`✅ "${nombre}" guardado en favoritos`);
};

// ==================== DISPLAY COUNTRY ====================
function displayCountryInfo(country) {
    const countryCard = document.getElementById('countryCard');
    const weatherCard = document.getElementById('weatherCard');
    const currencyCard = document.getElementById('currencyCard');
    const attractionsCard = document.getElementById('attractionsCard');
    
    if (countryCard) countryCard.style.display = 'block';
    if (weatherCard) weatherCard.style.display = 'block';
    if (currencyCard) currencyCard.style.display = 'block';
    if (attractionsCard) attractionsCard.style.display = 'block';
    
    document.getElementById('countryFlag').src = country.flag;
    document.getElementById('countryName').textContent = country.name;
    document.getElementById('capital').textContent = country.capital;
    document.getElementById('region').textContent = country.region;
    document.getElementById('subregion').textContent = country.subregion;
    document.getElementById('currency').textContent = country.currency;
    document.getElementById('language').textContent = country.language;
    document.getElementById('population').textContent = country.population.toLocaleString();
    
    // CORRECCIÓN IMPORTANTE: Mostrar el código de moneda correctamente
    const toCurrencyInput = document.getElementById('toCurrency');
    if (toCurrencyInput) {
        toCurrencyInput.value = country.code || country.currencyCode || 'USD';
        toCurrencyInput.placeholder = `Moneda: ${country.code || country.currencyCode || 'USD'}`;
    }
    
    const favBtn = document.getElementById('saveFavoriteBtn');
    if (isCountryFavorite(country.name)) {
        favBtn.innerHTML = '<i class="fas fa-heart"></i> Quitar de favoritos';
    } else {
        favBtn.innerHTML = '<i class="far fa-heart"></i> Guardar destino favorito';
    }
    
}

document.getElementById('saveFavoriteBtn')?.addEventListener('click', () => {
    if (!currentCountry) return;

    if (!getAuth()) {
        alert('⚠️ Debes iniciar sesión para guardar destinos favoritos.');
        showAuthModal();
        toggleAuthSection(true);
        return;
    }
    
    if (isCountryFavorite(currentCountry.name)) {
        removeFavoriteCountry(currentCountry.name);
        document.getElementById('saveFavoriteBtn').innerHTML = '<i class="far fa-heart"></i> Guardar destino favorito';
    } else {
        addFavoriteCountry({ name: currentCountry.name, flag: currentCountry.flag });
        document.getElementById('saveFavoriteBtn').innerHTML = '<i class="fas fa-heart"></i> Quitar de favoritos';
    }
    updateFavoritesList();
    updateDashboardUI(getUser()?.name || '');
});

// ==================== WEATHER ====================
function displayWeather(weather) {
    const container = document.getElementById('weatherInfo');
    if (!container) return;
    
    container.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">
            <div>
                <i class="fas ${weather.icon}" style="font-size: 3rem;"></i>
                <div style="font-size: 2.5rem; font-weight: bold;">${weather.temperature}°C</div>
                <p>${weather.description}</p>
            </div>
            <div>
                <p><i class="fas fa-tint"></i> Humedad: ${weather.humidity}</p>
                <p><i class="fas fa-wind"></i> Viento: ${weather.windspeed} km/h</p>
            </div>
        </div>
    `;
}

// ==================== CURRENCY ====================
document.getElementById('convertBtn')?.addEventListener('click', async () => {
    if (!currentCountry) {
        alert('Primero busca un país');
        return;
    }
    
    const amount = parseFloat(document.getElementById('amountInput').value);
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = currentCountry.code || currentCountry.currencyCode;
    
    if (isNaN(amount) || amount <= 0) {
        alert('Ingresa una cantidad válida');
        return;
    }
    
    if (!toCurrency || toCurrency === 'undefined') {
        alert(`No se puede convertir a la moneda de ${currentCountry.name}. Intenta con otro país.`);
        return;
    }
    
    showLoader();
    try {
        // Usar la función convertCurrency de tu countries.js
        const result = convertCurrency(amount, fromCurrency, toCurrency);
        
        const resultDiv = document.getElementById('conversionResult');
        resultDiv.style.display = 'block';
        
        if (result.error) {
            resultDiv.innerHTML = `<p style="color: var(--danger);">❌ ${result.error}</p>`;
        } else {
            resultDiv.innerHTML = `
                <i class="fas fa-chart-line"></i> ${result.original} ${result.fromCurrency} = 
                <strong style="font-size: 1.3rem;">${result.convertedAmount} ${result.toCurrency}</strong>
                <br><small>Tasa: 1 ${result.fromCurrency} = ${result.exchangeRate} ${result.toCurrency}</small>
            `;
        }
    } catch (error) {
        const resultDiv = document.getElementById('conversionResult');
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<p style="color: var(--danger);">❌ Error en la conversión</p>`;
    } finally {
        hideLoader();
    }
});

// ==================== MAIN SEARCH ====================
async function searchDestination() {
    const query = searchInput.value.trim();
    if (!query) {
        alert('✈️ Ingresa un país (ej: Colombia, Francia, España, México)');
        return;
    }
    
    showLoader();
    
    try {
        const country = await searchCountry(query);
        
        if (!country) {
            throw new Error(`No se encontró "${query}". Prueba con: Colombia, México, España, Francia, Alemania, Italia, Japón, etc.`);
        }
        
        currentCountry = country;
        displayCountryInfo(country);
        
        addToHistory(country.name);
        updateHistoryList();
        updateDashboardUI(getUser()?.name || '');
        
        // Clima con coordenadas
        if (country.lat && country.lng) {
            try {
                const weather = await getWeatherByCoords(country.lat, country.lng);
                displayWeather(weather);
            } catch (e) {
                document.getElementById('weatherInfo').innerHTML = '<div class="empty-state"><i class="fas fa-cloud-sun"></i><p>Clima no disponible</p></div>';
            }
        } else if (country.latlng && country.latlng.length === 2) {
            try {
                const weather = await getWeatherByCoords(country.latlng[0], country.latlng[1]);
                displayWeather(weather);
            } catch (e) {
                document.getElementById('weatherInfo').innerHTML = '<div class="empty-state"><i class="fas fa-cloud-sun"></i><p>Clima no disponible</p></div>';
            }
        } else {
            document.getElementById('weatherInfo').innerHTML = '<div class="empty-state"><i class="fas fa-cloud-sun"></i><p>Coordenadas no disponibles</p></div>';
        }
        
        // ATRACCIONES - Versión corregida
        if (country && country.name) {
            console.log('📢 Buscando atracciones para:', country.name);
            try {
                let lat = 0, lon = 0;
                if (country.lat && country.lng) {
                    lat = country.lat;
                    lon = country.lng;
                } else if (country.latlng && country.latlng.length === 2) {
                    lat = country.latlng[0];
                    lon = country.latlng[1];
                }

                const attractions = await getAttractionsByCountry(lat, lon, country.name);
                console.log('📢 Atracciones recibidas:', attractions);
                if (attractions && attractions.length > 0) {
                    currentAttractions = attractions;
                    displayAttractions(attractions, country.name);
                } else {
                    document.getElementById('attractionsList').innerHTML = '<div class="empty-state"><i class="fas fa-map-marked-alt"></i><p>No hay atracciones registradas</p></div>';
                }
            } catch (err) {
                console.error('Error al obtener atracciones:', err);
                document.getElementById('attractionsList').innerHTML = '<div class="empty-state"><i class="fas fa-map-marked-alt"></i><p>Error al cargar atracciones</p></div>';
            }
        } else {
            console.error('Country o country.name es undefined:', country);
            document.getElementById('attractionsList').innerHTML = '<div class="empty-state"><i class="fas fa-map-marked-alt"></i><p>No se pudo cargar las atracciones</p></div>';
        }
        
    } catch (error) {
        console.error('Error en búsqueda:', error);
        alert(error.message);
        document.getElementById('countryCard').style.display = 'none';
        document.getElementById('weatherCard').style.display = 'none';
        document.getElementById('currencyCard').style.display = 'none';
        document.getElementById('attractionsCard').style.display = 'none';
    } finally {
        hideLoader();
    }
}

// ==================== EVENT LISTENERS ====================
searchBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    searchDestination();
});

searchInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchDestination();
});

// Sugerencias rápidas
document.querySelectorAll('.suggestion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const country = btn.getAttribute('data-country');
        if (country) {
            searchInput.value = country;
            searchDestination();
        }
    });
});

// ==================== INIT ====================
function init() {
    console.log('🚀 Travel Planner Pro Iniciado');
    console.log('✅ Países disponibles:', Object.keys(window.allCountries || {}).length);
    initTheme();
    checkUserRegistration();
    updateFavoritesList();
    updateHistoryList();
    updateFavAttractionsList();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}