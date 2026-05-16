pt src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
    // 1. CONFIGURAÇÃO DAS CAMADAS (Layers)
    const midnightLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 });
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{y}/{x}/{z}', {
        attribution: 'Gênioz Satellite'
    });

    // 2. INICIALIZAÇÃO DO MAPA
    const map = L.map('map', { 
        zoomControl: false,
        layers: [midnightLayer] // Começa com o modo noturno
    }).setView([-23.5505, -46.6333], 12);

    // 3. FUNÇÃO PARA TROCAR O MODO DO MAPA
    let modoSatelite = false;
    function alternarModo() {
        const pane = document.querySelector('.leaflet-tile-pane');
        if (!modoSatelite) {
            map.removeLayer(midnightLayer);
            satelliteLayer.addTo(map);
            pane.style.filter = "none"; // Remove o filtro escuro no satélite
            modoSatelite = true;
        } else {
            map.removeLayer(satelliteLayer);
            midnightLayer.addTo(map);
            pane.style.filter = "invert(100%) hue-rotate(190deg) brightness(85%) contrast(90%)";
            modoSatelite = false;
        }
    }

    // 4. BUSCA INTELIGENTE (Com correção de erro)
    async function buscarLocalizacao() {
        const input = document.getElementById('searchInput');
        const query = input.value.trim();
        if (query.length < 3) return;

        input.placeholder = "Gênioz buscando...";

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
            const data = await res.json();

            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                
                map.flyTo([lat, lon], 15, { duration: 2.5 });

                // Limpa marcadores anteriores
                map.eachLayer((layer) => {
                    if (layer instanceof L.Marker) map.removeLayer(layer);
                });

                L.marker([lat, lon]).addTo(map)
                    .bindPopup(`<div style="color:black"><b>Local Encontrado:</b><br>${display_name}</div>`)
                    .openPopup();
                
                input.placeholder = "Procurar no Gênioz Map...";
            } else {
                alert("Lugar não encontrado. Verifique a escrita.");
                input.placeholder = "Procurar no Gênioz Map...";
            }
        } catch (e) {
            alert("Erro na conexão.");
        }
    }

    // 5. GPS REAL
    function localizar() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                const { latitude, longitude } = pos.coords;
                map.flyTo([latitude, longitude], 16, { duration: 2 });
                L.marker([latitude, longitude]).addTo(map).bindPopup("<b style='color:black'>Você está aqui</b>").openPopup();
            });
        }
    }

    // 6. EVENTOS
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') buscarLocalizacao();
    });
</script>