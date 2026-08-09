// =====================================================
// WEBGIS NAGARI KOTO BARU
// File: js/map.js
// =====================================================


// =====================================================
// 1. INISIALISASI PETA
// =====================================================

const map = L.map("map", {
    center: [-0.947, 100.612],
    zoom: 13,
    zoomControl: true
});


// =====================================================
// 2. BASEMAP OPENSTREETMAP
// =====================================================

const osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
    }
);

osm.addTo(map);


// =====================================================
// 3. VARIABEL GLOBAL
// =====================================================

// Menyimpan layer batas Nagari
let batasNagari = null;

// Menyimpan seluruh marker
let semuaMarker = [];

// Menyimpan data lokasi
let dataLokasi = [];


// =====================================================
// 4. KONFIGURASI KATEGORI
// =====================================================

const kategoriConfig = {

    pemerintahan: {
        nama: "Pemerintahan",
        ikon: "🏛️",
        warna: "#2563eb"
    },

    pendidikan: {
        nama: "Pendidikan",
        ikon: "🎓",
        warna: "#7c3aed"
    },

    ibadah: {
        nama: "Ibadah",
        ikon: "🕌",
        warna: "#059669"
    },

    kesehatan: {
        nama: "Kesehatan",
        ikon: "🏥",
        warna: "#dc2626"
    },

    umkm: {
        nama: "UMKM",
        ikon: "🛍️",
        warna: "#d97706"
    },

    wisata: {
        nama: "Wisata",
        ikon: "🌴",
        warna: "#0891b2"
    }

};


// =====================================================
// 5. SCALE BAR
// =====================================================

L.control.scale({
    imperial: false,
    position: "bottomleft"
}).addTo(map);


// =====================================================
// 6. TOMBOL HOME
// =====================================================

const HomeControl = L.Control.extend({

    options: {
        position: "topleft"
    },

    onAdd: function() {

        const container = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        const button = L.DomUtil.create(
            "button",
            "",
            container
        );

        button.innerHTML = "⌂";

        button.title = "Kembali ke Nagari Koto Baru";

        button.type = "button";

        button.style.width = "34px";
        button.style.height = "34px";
        button.style.fontSize = "20px";
        button.style.fontWeight = "bold";
        button.style.cursor = "pointer";
        button.style.backgroundColor = "white";
        button.style.border = "none";

        L.DomEvent.disableClickPropagation(button);

        button.onclick = function() {

            if (batasNagari) {

                map.fitBounds(
                    batasNagari.getBounds(),
                    {
                        padding: [30, 30]
                    }
                );

            }

        };

        return container;
    }

});

map.addControl(
    new HomeControl()
);


// =====================================================
// 7. TOMBOL FULLSCREEN
// =====================================================

const FullscreenControl = L.Control.extend({

    options: {
        position: "topleft"
    },

    onAdd: function() {

        const container = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        const button = L.DomUtil.create(
            "button",
            "",
            container
        );

        button.innerHTML = "⛶";

        button.title = "Layar penuh";

        button.type = "button";

        button.style.width = "34px";
        button.style.height = "34px";
        button.style.fontSize = "18px";
        button.style.cursor = "pointer";
        button.style.backgroundColor = "white";
        button.style.border = "none";

        L.DomEvent.disableClickPropagation(button);

        button.onclick = function() {

            const mapElement =
                document.getElementById("map");

            if (!document.fullscreenElement) {

                if (mapElement.requestFullscreen) {

                    mapElement.requestFullscreen();

                }

            } else {

                document.exitFullscreen();

            }

        };

        return container;
    }

});

map.addControl(
    new FullscreenControl()
);


// =====================================================
// 8. KOORDINAT MOUSE
// =====================================================

map.on("mousemove", function(e) {

    const coordinate =
        document.getElementById("coordinate");

    if (!coordinate) {
        return;
    }

    coordinate.innerHTML = `
        <strong>Koordinat</strong>
        <br>
        Lat: ${e.latlng.lat.toFixed(6)}
        <br>
        Lng: ${e.latlng.lng.toFixed(6)}
    `;

});


// Informasi awal koordinat

const coordinate =
    document.getElementById("coordinate");

if (coordinate) {

    coordinate.innerHTML = `
        <strong>Koordinat</strong>
        <br>
        Gerakkan mouse di atas peta
    `;

}


// =====================================================
// 9. FUNGSI LOADING
// =====================================================

function sembunyikanLoading() {

    const loading =
        document.getElementById("loading");

    if (loading) {

        loading.style.display = "none";

    }

}


function tampilkanErrorLoading(pesan) {

    const loading =
        document.getElementById("loading");

    if (loading) {

        loading.innerHTML = `
            <div>
                <strong>Terjadi Kesalahan</strong>
                <br>
                <small>${pesan}</small>
            </div>
        `;

    }

}


// =====================================================
// 10. LOAD GEOJSON BATAS NAGARI
// =====================================================

fetch("data/kotobaru.geojson")

    .then(response => {

        if (!response.ok) {

            throw new Error(
                "File kotobaru.geojson tidak ditemukan."
            );

        }

        return response.json();

    })

    .then(data => {

        // ---------------------------------------------
        // Membuat layer batas Nagari
        // ---------------------------------------------

        batasNagari = L.geoJSON(data, {

            style: {

                color: "#0f6b3f",

                weight: 3,

                opacity: 1,

                fillColor: "#4ade80",

                fillOpacity: 0.15

            },


            onEachFeature: function(
                feature,
                layer
            ) {

                layer.bindPopup(`
                    <div class="boundary-popup">

                        <strong>
                            Nagari Koto Baru
                        </strong>

                        <br>

                        Kecamatan Kubung

                        <br>

                        Kabupaten Solok

                    </div>
                `);


                // Hover

                layer.on(
                    "mouseover",
                    function() {

                        layer.setStyle({

                            weight: 4,

                            fillOpacity: 0.25

                        });

                    }
                );


                // Mouse keluar

                layer.on(
                    "mouseout",
                    function() {

                        layer.setStyle({

                            weight: 3,

                            fillOpacity: 0.15

                        });

                    }
                );

            }

        }).addTo(map);


        // ---------------------------------------------
        // Zoom otomatis
        // ---------------------------------------------

        map.fitBounds(
            batasNagari.getBounds(),
            {
                padding: [30, 30]
            }
        );


        // ---------------------------------------------
        // Setelah batas berhasil,
        // load data lokasi
        // ---------------------------------------------

        return loadDataLokasi();

    })

    .catch(error => {

        console.error(
            "Gagal memuat GeoJSON:",
            error
        );

        tampilkanErrorLoading(
            "Periksa file data/kotobaru.geojson"
        );

    });


// =====================================================
// 11. LOAD DATA LOKASI.JSON
// =====================================================

function loadDataLokasi() {

    return fetch("data/lokasi.json")

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    "File lokasi.json tidak ditemukan."
                );

            }

            return response.json();

        })

        .then(data => {

            dataLokasi = data;

            console.log(
                `Berhasil memuat ${dataLokasi.length} lokasi.`
            );


            // Tampilkan semua marker

            tampilkanSemuaMarker();


            // Sembunyikan loading

            sembunyikanLoading();

        })

        .catch(error => {

            console.error(
                "Gagal memuat lokasi:",
                error
            );

            tampilkanErrorLoading(
                "Periksa file data/lokasi.json"
            );

        });

}


// =====================================================
// 12. MEMBUAT ICON MARKER
// =====================================================

function buatIconMarker(kategori) {

    const config =
        kategoriConfig[kategori]
        || {

            nama: "Lokasi",

            ikon: "📍",

            warna: "#374151"

        };


    return L.divIcon({

        className: "custom-marker",

        html: `
            <div
                class="marker-wrapper"
                style="--marker-color: ${config.warna};"
            >

                <div class="marker-icon">
                    ${config.ikon}
                </div>

            </div>
        `,

        iconSize: [42, 48],

        iconAnchor: [21, 48],

        popupAnchor: [0, -45]

    });

}


// =====================================================
// 13. MEMBUAT POPUP
// =====================================================

function buatPopupLokasi(item) {

    const config =
        kategoriConfig[item.kategori]
        || {

            nama: "Lokasi",

            ikon: "📍",

            warna: "#374151"

        };


    const linkGoogleMaps =
        `https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`;


    return `

        <div class="location-popup">

            <div
                class="popup-category"
                style="
                    background-color:
                    ${config.warna};
                "
            >

                ${config.ikon}

                ${config.nama}

            </div>


            <div class="popup-content">

                <h3>
                    ${item.nama}
                </h3>


                <div class="popup-info">

                    <strong>
                        📍 Alamat
                    </strong>

                    <p>
                        ${item.alamat}
                    </p>

                </div>


                <div class="popup-info">

                    <strong>
                        ℹ️ Informasi
                    </strong>

                    <p>
                        ${item.deskripsi}
                    </p>

                </div>


                <div class="popup-info">

                    <strong>
                        🌐 Koordinat
                    </strong>

                    <p>
                        ${Number(item.latitude).toFixed(6)},
                        ${Number(item.longitude).toFixed(6)}
                    </p>

                </div>


                <a
                    href="${linkGoogleMaps}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="popup-direction"
                >
                    📍 Petunjuk Arah
                </a>

            </div>

        </div>

    `;

}


// =====================================================
// 14. MEMBUAT MARKER
// =====================================================

function buatMarker(item) {

    const marker =
        L.marker(
            [
                Number(item.latitude),
                Number(item.longitude)
            ],
            {
                icon:
                    buatIconMarker(
                        item.kategori
                    )
            }
        );


    marker.bindPopup(
        buatPopupLokasi(item),
        {
            maxWidth: 320,
            minWidth: 260
        }
    );


    // Simpan informasi kategori
    marker.kategori = item.kategori;

    // Simpan data lokasi
    marker.dataLokasi = item;


    return marker;

}


// =====================================================
// 15. TAMPILKAN SEMUA MARKER
// =====================================================

function tampilkanSemuaMarker() {

    // Hapus marker lama

    semuaMarker.forEach(
        marker => {

            map.removeLayer(marker);

        }
    );


    semuaMarker = [];


    // Buat marker baru

    dataLokasi.forEach(
        item => {

            const marker =
                buatMarker(item);

            marker.addTo(map);

            semuaMarker.push(marker);

        }
    );


    console.log(
        `Menampilkan ${semuaMarker.length} marker.`
    );

}


// =====================================================
// 16. FILTER KATEGORI
// =====================================================

function filterKategori(kategori) {

    // Hapus semua marker

    semuaMarker.forEach(
        marker => {

            map.removeLayer(marker);

        }
    );


    semuaMarker = [];


    // Jika semua

    if (kategori === "semua") {

        tampilkanSemuaMarker();

        return;

    }


    // Filter data

    const dataFiltered =
        dataLokasi.filter(
            item =>
                item.kategori === kategori
        );


    // Tampilkan hasil filter

    dataFiltered.forEach(
        item => {

            const marker =
                buatMarker(item);

            marker.addTo(map);

            semuaMarker.push(marker);

        }
    );


    console.log(
        `Kategori ${kategori}: ${dataFiltered.length} lokasi.`
    );


    // Zoom ke hasil jika ada

    if (dataFiltered.length > 0) {

        const group =
            L.featureGroup(
                semuaMarker
            );

        map.fitBounds(
            group.getBounds(),
            {
                padding: [50, 50],
                maxZoom: 16
            }
        );

    }

}


// =====================================================
// 17. EVENT TOMBOL KATEGORI
// =====================================================

const tombolKategori =
    document.querySelectorAll(
        ".category-button"
    );


tombolKategori.forEach(
    button => {

        button.addEventListener(
            "click",
            function() {

                const kategori =
                    this.dataset.category;


                // Hapus active dari semua tombol

                tombolKategori.forEach(
                    btn => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                // Aktifkan tombol yang dipilih

                this.classList.add(
                    "active"
                );


                // Filter

                filterKategori(kategori);

            }
        );

    }
);


// =====================================================
// 18. PENCARIAN LOKASI
// =====================================================

const searchBox =
    document.getElementById(
        "searchBox"
    );


if (searchBox) {

    searchBox.addEventListener(
        "input",
        function() {

            const keyword =
                this.value
                    .toLowerCase()
                    .trim();


            // Jika kosong
            // tampilkan semua marker

            if (keyword === "") {

                tampilkanSemuaMarker();

                return;

            }


            // Cari berdasarkan nama,
            // kategori, dan alamat

            const hasil =
                dataLokasi.filter(
                    item => {

                        const nama =
                            String(
                                item.nama
                            ).toLowerCase();


                        const kategori =
                            String(
                                item.kategori
                            ).toLowerCase();


                        const alamat =
                            String(
                                item.alamat
                            ).toLowerCase();


                        return (
                            nama.includes(keyword)
                            ||
                            kategori.includes(keyword)
                            ||
                            alamat.includes(keyword)
                        );

                    }
                );


            // Hapus marker lama

            semuaMarker.forEach(
                marker => {

                    map.removeLayer(marker);

                }
            );


            semuaMarker = [];


            // Tampilkan hasil pencarian

            hasil.forEach(
                item => {

                    const marker =
                        buatMarker(item);

                    marker.addTo(map);

                    semuaMarker.push(marker);

                }
            );


            // Zoom ke hasil

            if (hasil.length > 0) {

                const group =
                    L.featureGroup(
                        semuaMarker
                    );


                map.fitBounds(
                    group.getBounds(),
                    {
                        padding: [50, 50],
                        maxZoom: 16
                    }
                );

            }

        }
    );

}


// =====================================================
// 19. RESET FILTER SAAT SEARCH KOSONG
// =====================================================

if (searchBox) {

    searchBox.addEventListener(
        "search",
        function() {

            if (
                this.value.trim() === ""
            ) {

                tampilkanSemuaMarker();

            }

        }
    );

}


// =====================================================
// 20. CONSOLE STATUS
// =====================================================

console.log(
    "======================================"
);

console.log(
    "WebGIS Nagari Koto Baru"
);

console.log(
    "Map.js berhasil dijalankan."
);

console.log(
    "======================================"
);