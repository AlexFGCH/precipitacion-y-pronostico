(() => {
  window.agregarControlesMapa = (map, volverAlArea) => {
    const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });
    const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, attribution: 'Imagery © Esri and contributors'
    });
    streets.addTo(map);
    L.control.layers({'Calles · OpenStreetMap': streets, 'Satélite · Esri': satellite}, null, {
      position: 'topright'
    }).addTo(map);
    const navigation = L.control({position:'topleft'});
    navigation.onAdd = () => {
      const block = L.DomUtil.create('div', 'leaflet-bar visor-map-actions');
      L.DomEvent.disableClickPropagation(block);
      L.DomEvent.disableScrollPropagation(block);
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Zoom to layer';
      reset.title = 'Volver a toda el área de estudio';
      reset.addEventListener('click', volverAlArea);

      const google = document.createElement('a');
      google.textContent = 'Google Maps ↗';
      google.target = '_blank';
      google.rel = 'noopener noreferrer';
      google.title = 'Abrir esta vista de calles en Google Maps';
      const updateGoogleLink = () => {
        const center = map.getCenter();
        const query = new URLSearchParams({
          api:'1', map_action:'map', center:`${center.lat},${center.lng}`,
          zoom:String(Math.round(map.getZoom())), basemap:'roadmap'
        });
        google.href = `https://www.google.com/maps/@?${query}`;
      };
      map.on('moveend', updateGoogleLink);
      if (map.getZoom() !== undefined) updateGoogleLink();
      block.append(reset, google);
      return block;
    };
    navigation.addTo(map);
  };
})();
