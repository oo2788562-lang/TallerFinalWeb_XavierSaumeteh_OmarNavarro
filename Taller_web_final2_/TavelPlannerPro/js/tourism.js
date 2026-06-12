

// Función para obtener atracciones de un país
function getAttractionsForCountry(countryName, attractionsArray) {
    if (!attractionsArray || attractionsArray.length === 0) {
        return [];
    }
    
    const countryKey = Object.keys(attractionsByCountry).find(
        key => key.toLowerCase() === countryName.toLowerCase()
    );
    
    if (!countryKey) {
        // Si no existe en nuestra base, usar los nombres del array con descripción genérica
        return attractionsArray.map(name => ({
            name: name,
            category: '🎯 Atracción',
            description: `Lugar emblemático para visitar en ${countryName}.`,
            image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=250&fit=crop'
        }));
    }
    
    return attractionsByCountry[countryKey] || [];
}


// Exportar para uso global
// Buscar POIs usando la API pública de Wikimedia (sin API key). Devuelve {name, category, description, image}
async function searchPOIsByCoordsWikimedia(lat, lon, limit = 5, radius = 10000) {
    try {
        const gsUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}%7C${lon}&gsradius=${radius}&gslimit=${limit}&format=json&origin=*`;
        const gsResp = await fetch(gsUrl);
        if (!gsResp.ok) return null;
        const gsJson = await gsResp.json();
        const pages = gsJson?.query?.geosearch;
        if (!pages || pages.length === 0) return null;

        const pageIds = pages.map(p => p.pageid).join('|');
        const detailsUrl = `https://en.wikipedia.org/w/api.php?action=query&pageids=${pageIds}&prop=pageimages|extracts|info&inprop=url&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=400&format=json&origin=*`;
        const detResp = await fetch(detailsUrl);
        if (!detResp.ok) return null;
        const detJson = await detResp.json();

        const results = Object.values(detJson.query.pages).map(pg => {
            const image = (pg.thumbnail && pg.thumbnail.source) || (pg.original && pg.original.source);
            return image ? {
                name: pg.title,
                category: 'Lugar',
                description: (pg.extract && pg.extract.length > 0) ? pg.extract : `Lugar interesante en ${lat}, ${lon}`,
                image
            } : null;
        }).filter(item => item && item.name && item.image);

        return results.slice(0, limit);
    } catch (err) {
        console.log('Wikimedia POI error:', err);
        return null;
    }
}

// Obtener atracciones locales por nombre de país
function getLocalAttractions(countryName) {
    if (!countryName) return [];
    const countryKey = Object.keys(attractionsByCountry).find(k => k.toLowerCase() === countryName.toLowerCase());
    return countryKey ? attractionsByCountry[countryKey] : [];
}

// Función principal que intenta obtener POIs; primero intenta Wikimedia por coordenadas, luego fallback local
async function getAttractionsByCountry(lat, lon, countryName) {
    try {
        const hasCoords = lat && lon && Number(lat) !== 0 && Number(lon) !== 0;
        if (hasCoords) {
            const wikidata = await searchPOIsByCoordsWikimedia(lat, lon, 5);
            if (wikidata && wikidata.length > 0) return wikidata;
        }
    } catch (e) {
        console.log('Error buscando POIs por coordenadas (Wikimedia):', e);
    }

    // Fallback final a datos locales; solo devolver locales si hay imagen definida
    const local = getLocalAttractions(countryName).slice(0, 5);
    return local.filter(att => att.image && att.image.trim() !== '');
}

// Exponer la función globalmente
window.getAttractionsByCountry = getAttractionsByCountry;

// Mantener export existente
window.getAttractionsForCountry = getAttractionsForCountry;

console.log('✅ tourism.js cargado correctamente');
console.log('🌍 Países con atracciones:', Object.keys(attractionsByCountry).length);
