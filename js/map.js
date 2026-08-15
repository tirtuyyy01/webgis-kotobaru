// =====================================================
// WEBGIS NAGARI KOTO BARU
// File: js/map.js
// =====================================================


// =====================================================
// 1. KONFIGURASI DASAR
// =====================================================

const DEFAULT_CENTER = [-0.8308, 100.6555];
const DEFAULT_ZOOM = 13;


// =====================================================
// 2. INISIALISASI PETA
// =====================================================

const map = L.map("map", {
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    zoomControl: true
});


// =====================================================
// 3. BASEMAP
// =====================================================

const osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
    }
);

const osmHot = L.tileLayer(
    "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors, Tiles style by HOT"
    }
);

const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri"
    }
);

osm.addTo(map);


// =====================================================
// 4. KONTROL BASEMAP
// =====================================================

const baseMaps = {
    "OpenStreetMap": osm,
    "OpenStreetMap HOT": osmHot,
    "Satellite": satellite
};

L.control.layers(
    baseMaps,
    null,
    {
        position: "topright",
        collapsed: true
    }
).addTo(map);


// =====================================================
// 5. VARIABEL GLOBAL
// =====================================================

let batasNagari = null;
let semuaLokasi = [];
let markerLayer = L.layerGroup().addTo(map);
let markerById = {};


// =====================================================
// 6. KONFIGURASI KATEGORI
// =====================================================

const kategoriConfig = {
    pemerintahan: {
        nama: "Pemerintahan",
        emoji: "🏛️",
        className: "marker-pemerintahan"
    },
    pendidikan: {
        nama: "Pendidikan",
        emoji: "🏫",
        className: "marker-pendidikan"
    },
    ibadah: {
        nama: "Ibadah",
        emoji: "🕌",
        className: "marker-ibadah"
    },
    kesehatan: {
        nama: "Kesehatan",
        emoji: "🏥",
        className: "marker-kesehatan"
    },
    umkm: {
        nama: "UMKM",
        emoji: "🛍️",
        className: "marker-umkm"
    },
    wisata: {
        nama: "Wisata",
        emoji: "🌴",
        className: "marker-wisata"
    },
    olahraga: {
        nama: "Olahraga",
        emoji: "⚽",
        className: "marker-olahraga"
    },
    budaya: {
        nama: "Budaya",
        emoji: "🎭",
        className: "marker-budaya"
    },
    fasilitas_umum: {
        nama: "Fasilitas Umum",
        emoji: "🏤",
        className: "marker-fasilitas-umum"
    }
};


// =====================================================
// 7. DATA KHUSUS UMKM
// =====================================================

const dataUMKM = {
    "Esi Maestro Kuliner": {
        tentang: "UMKM yang memproduksi berbagai olahan ikan dan makanan. Produk unggulannya adalah ikan bilih goreng dalam varian original dan crispy.",
        produkUnggulan: [
            "Ikan Bilih Goreng Original",
            "Ikan Bilih Goreng Crispy"
        ],
        produkLainnya: [
            "Siomay",
            "Nugget",
            "Olahan ikan",
            "Aneka kue",
            "Roti"
        ],
        instagram: "https://www.instagram.com/esi.kurniawati/",
        video: "https://example.com/video-esi-maestro-kuliner",
        foto: [
            "assets/images/umkm/bilih1.webp",
            "assets/images/umkm/bilih2.webp",
            "assets/images/umkm/bilih3.webp"
        ]
    },
    "Usaha Sulaman Benang Emas dan Perak (RINI)": {
        tentang: "Usaha kerajinan yang memproduksi berbagai jenis sulaman menggunakan benang emas dan perak. Kerajinan ini merupakan salah satu bentuk usaha masyarakat yang mempertahankan keterampilan seni sulaman tradisional di Nagari Koto Baru.",

        produkUnggulan: [
            "Sulaman Benang Emas",
            "Sulaman Benang Perak"
        ],

        produkLainnya: [
            "Berbagai jenis kerajinan sulaman",
            "Kerajinan berbahan benang emas",
            "Kerajinan berbahan benang perak"
        ],

        instagram: "",

        video: "",

        noHp: "082289236002",

        foto: [
            "assets/images/umkm/sulam1.webp",
            "assets/images/umkm/sulam2.webp",
            "assets/images/umkm/sulam3.webp"
        ]
    }
};


// =====================================================
// 8. ICON MARKER
// =====================================================

function buatIcon(kategori) {
    const config =
        kategoriConfig[kategori] ||
        {
            nama: "Lokasi",
            emoji: "📍",
            className: "marker-default"
        };

    return L.divIcon({
        className: "custom-marker-wrapper",
        html: `
            <div class="custom-marker ${config.className}">
                <span>${config.emoji}</span>
            </div>
        `,
        iconSize: [42, 42],
        iconAnchor: [21, 42],
        popupAnchor: [0, -42]
    });
}


// =====================================================
// 9. LOAD BATAS NAGARI
// =====================================================

function loadBatasNagari() {
    return fetch("data/kotobaru.geojson")
        .then(function(response) {
            if (!response.ok) {
                throw new Error("File kotobaru.geojson tidak ditemukan.");
            }
            return response.json();
        })
        .then(function(data) {
            batasNagari = L.geoJSON(data, {
                style: {
                    color: "#0f6b3f",
                    weight: 3,
                    opacity: 1,
                    fillColor: "#4ade80",
                    fillOpacity: 0.15
                },
                onEachFeature: function(feature, layer) {
                    layer.bindPopup(`
                        <div class="boundary-popup">
                            <h3>Nagari Koto Baru</h3>
                            <p>Kecamatan Kubung</p>
                            <p>Kabupaten Solok</p>
                        </div>
                    `);

                    layer.on("mouseover", function() {
                        layer.setStyle({
                            weight: 4,
                            fillOpacity: 0.25
                        });
                    });

                    layer.on("mouseout", function() {
                        layer.setStyle({
                            weight: 3,
                            fillOpacity: 0.15
                        });
                    });
                }
            }).addTo(map);

            map.fitBounds(batasNagari.getBounds(), {
                padding: [30, 30]
            });

            return batasNagari;
        });
}


// =====================================================
// 10. LOAD DATA LOKASI
// =====================================================

function loadLokasi() {
    return fetch("data/lokasi.json")
        .then(function(response) {
            if (!response.ok) {
                throw new Error("File lokasi.json tidak ditemukan.");
            }
            return response.json();
        })
        .then(function(data) {
            semuaLokasi = data;
            console.log("Data lokasi berhasil dimuat:", semuaLokasi);
            tampilkanSemuaMarker();
            return semuaLokasi;
        });
}


// =====================================================
// 11. POPUP UMKM
// =====================================================

function buatPopupUMKM(lokasi) {
    const info = dataUMKM[lokasi.nama];

    if (!info) {
        return buatPopupBiasa(lokasi);
    }

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lokasi.latitude},${lokasi.longitude}`;

    const galeriFoto = info.foto
        .map(function(foto, index) {
            return `
                <div class="umkm-slide">
                    <img
                        src="${foto}"
                        alt="${lokasi.nama} - Foto ${index + 1}"
                        class="umkm-popup-image"
                        loading="lazy"
                    >
                </div>
            `;
        })
        .join("");

    const produkUnggulan = info.produkUnggulan
        .map(function(produk) {
            return `<li>${produk}</li>`;
        })
        .join("");

    const produkLainnya = info.produkLainnya
        .map(function(produk) {
            return `<li>${produk}</li>`;
        })
        .join("");

    return `
        <div class="location-popup umkm-popup">

            <!-- FOTO CAROUSEL -->
            <div class="umkm-gallery-wrapper">
                <button
                    type="button"
                    class="umkm-gallery-button umkm-gallery-prev"
                    onclick="geserFotoUMKM('${lokasi.id}', -1)"
                    aria-label="Foto sebelumnya"
                >
                    ‹
                </button>

                <div
                    class="umkm-gallery"
                    id="umkmGallery-${lokasi.id}"
                >
                    ${galeriFoto}
                </div>

                <button
                    type="button"
                    class="umkm-gallery-button umkm-gallery-next"
                    onclick="geserFotoUMKM('${lokasi.id}', 1)"
                    aria-label="Foto berikutnya"
                >
                    ›
                </button>
            </div>

            <!-- JUDUL -->
            <h3 class="popup-name">${lokasi.nama}</h3>

            <!-- KATEGORI -->
            <div class="popup-category" style="background:#f97316;">
                🛍️ UMKM
            </div>

            <hr>

            <!-- TENTANG -->
            <div class="popup-section">
                <strong>Tentang UMKM</strong>
                <p>${info.tentang}</p>
            </div>

            <!-- PRODUK UNGGULAN -->
            <div class="popup-section">
                <strong>⭐ Produk Unggulan</strong>
                <ul class="umkm-product-list">
                    ${produkUnggulan}
                </ul>
            </div>

            <!-- PRODUK LAINNYA -->
            <div class="popup-section">
                <strong>🛍️ Produk Lainnya</strong>
                <ul class="umkm-product-list">
                    ${produkLainnya}
                </ul>
            </div>

            <!-- ALAMAT -->
            <div class="popup-section">
                <strong>📍 Alamat</strong>
                <p>${lokasi.alamat}</p>
            </div>

            <!-- INSTAGRAM -->
            <a
                href="${info.instagram}"
                target="_blank"
                rel="noopener noreferrer"
                class="umkm-social-button instagram-button"
            >
                📷 Instagram
            </a>

            <!-- VIDEO -->
            <a
                href="${info.video}"
                target="_blank"
                rel="noopener noreferrer"
                class="umkm-social-button video-button"
            >
                🎥 Video Promosi
            </a>

            <!-- PETUNJUK ARAH -->
            <a
                href="${googleMapsUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="direction-button"
            >
                📍 Petunjuk Arah
            </a>

            <!-- KOORDINAT -->
            <div class="popup-section popup-coordinate">
                <strong>Koordinat</strong>
                <p>
                    ${Number(lokasi.latitude).toFixed(6)},
                    ${Number(lokasi.longitude).toFixed(6)}
                </p>
            </div>

            <!-- SUMBER -->
            <div class="popup-source">
                Sumber: ${lokasi.sumber}
            </div>

        </div>
    `;
}


// Handler slider foto UMKM
function geserFotoUMKM(id, arah) {
    const gallery = document.getElementById(`umkmGallery-${id}`);
    if (!gallery) return;

    const slideWidth = gallery.clientWidth;

    gallery.scrollBy({
        left: slideWidth * arah,
        behavior: "smooth"
    });
}


// =====================================================
// 12. POPUP LOKASI BIASA
// =====================================================

function buatPopupBiasa(lokasi) {
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lokasi.latitude},${lokasi.longitude}`;

    const config =
        kategoriConfig[lokasi.kategori] ||
        {
            nama: "Lokasi",
            emoji: "📍"
        };

    return `
        <div class="location-popup">
            <h3 class="popup-name">${lokasi.nama}</h3>

            <div
                class="popup-category"
                style="background: ${getWarnaKategori(lokasi.kategori)};"
            >
                ${config.emoji} ${config.nama}
            </div>

            <hr>

            <div class="popup-section">
                <strong>Alamat:</strong>
                <p>${lokasi.alamat}</p>
            </div>

            <div class="popup-section">
                <strong>Deskripsi:</strong>
                <p>${lokasi.deskripsi}</p>
            </div>

            <div class="popup-section">
                <strong>Koordinat:</strong>
                <p>
                    ${Number(lokasi.latitude).toFixed(6)},
                    ${Number(lokasi.longitude).toFixed(6)}
                </p>
            </div>

            <div class="popup-section">
                <strong>Sumber:</strong>
                <p>${lokasi.sumber}</p>
            </div>

            <a
                href="${googleMapsUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="direction-button"
            >
                📍 Petunjuk Arah
            </a>
        </div>
    `;
}


// =====================================================
// 13. PEMILIH POPUP
// =====================================================

function buatPopup(lokasi) {
    if (lokasi.kategori && lokasi.kategori.toLowerCase() === "umkm") {
        return buatPopupUMKM(lokasi);
    }
    return buatPopupBiasa(lokasi);
}


// =====================================================
// 14. WARNA KATEGORI
// =====================================================

function getWarnaKategori(kategori) {
    switch (kategori.toLowerCase()) {
        case "pemerintahan":
            return "#166534";
        case "pendidikan":
            return "#7c3aed";
        case "ibadah":
            return "#2563eb";
        case "kesehatan":
            return "#dc2626";
        case "umkm":
            return "#f97316";
        case "wisata":
            return "#0d9488";
        case "olahraga":
            return "#0891b2";
        case "budaya":
            return "#a855f7";
        case "fasilitas_umum":
            return "#475569";
        default:
            return "#6b7280";
    }
}


// =====================================================
// 15. MEMBUAT MARKER
// =====================================================

function buatMarker(lokasi) {
    const marker = L.marker(
        [Number(lokasi.latitude), Number(lokasi.longitude)],
        { icon: buatIcon(lokasi.kategori) }
    );

    const isMobile = window.innerWidth <= 768;

    marker.bindPopup(buatPopup(lokasi), {
        maxWidth: isMobile ? 300 : 380,
        // Sesuaikan tinggi maksimal scroll sesuai ukuran layar pengguna
        maxHeight: isMobile
            ? Math.min(window.innerHeight * 0.65, 460)
            : Math.min(window.innerHeight * 0.75, 520),
        autoPan: true,
        autoPanPaddingTopLeft: [20, isMobile ? 85 : 100],
        autoPanPaddingBottomRight: [20, 40],
        closeButton: true,
        keepInView: true
    });

    marker.on("click", function() {
        map.setView(
            [Number(lokasi.latitude), Number(lokasi.longitude)],
            16,
            { animate: true }
        );
    });

    markerById[lokasi.id] = marker;
    return marker;
}


// =====================================================
// 16. TAMPILKAN SEMUA MARKER
// =====================================================

function tampilkanSemuaMarker() {
    markerLayer.clearLayers();
    markerById = {};

    semuaLokasi.forEach(function(lokasi) {
        const marker = buatMarker(lokasi);
        markerLayer.addLayer(marker);
    });
}


// =====================================================
// 17. FILTER KATEGORI
// =====================================================

function tampilkanMarkerByKategori(kategori) {
    markerLayer.clearLayers();
    markerById = {};

    const lokasiFilter = semuaLokasi.filter(function(lokasi) {
        return lokasi.kategori.toLowerCase() === kategori.toLowerCase();
    });

    lokasiFilter.forEach(function(lokasi) {
        const marker = buatMarker(lokasi);
        markerLayer.addLayer(marker);
    });

    if (lokasiFilter.length > 0) {
        const group = L.featureGroup(
            lokasiFilter.map(function(lokasi) {
                return markerById[lokasi.id];
            })
        );

        map.fitBounds(group.getBounds(), {
            padding: [60, 60],
            maxZoom: 15
        });
    }
}


// =====================================================
// 18. LIHAT SEMUA LOKASI
// =====================================================

function lihatSemuaLokasi() {
    tampilkanSemuaMarker();

    if (batasNagari) {
        map.fitBounds(batasNagari.getBounds(), {
            padding: [30, 30]
        });
    }
}


// =====================================================
// 19. TOMBOL KATEGORI
// =====================================================

function aktifkanTombolKategori() {
    const tombolKategori = document.querySelectorAll(".category-button");

    tombolKategori.forEach(function(button) {
        button.addEventListener("click", function() {
            const kategori = button.dataset.kategori;

            tombolKategori.forEach(function(btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            if (kategori === "semua") {
                lihatSemuaLokasi();
            } else {
                tampilkanMarkerByKategori(kategori);
            }

            if (window.innerWidth <= 768) {
                tutupSidebarMobile();
            }
        });
    });
}


// =====================================================
// 20. DAFTAR HASIL PENCARIAN
// =====================================================

function buatDaftarLokasi(data = semuaLokasi) {
    const container = document.getElementById("searchResults");
    if (!container) return;

    container.innerHTML = "";

    if (data.length === 0) {
        container.innerHTML = `
            <div class="no-result">
                Lokasi tidak ditemukan.
            </div>
        `;
        return;
    }

    data.forEach(function(lokasi) {
        const item = document.createElement("div");
        item.className = "location-result";

        item.innerHTML = `
            <div class="location-result-icon">
                ${getEmojiKategori(lokasi.kategori)}
            </div>
            <div class="location-result-content">
                <strong>${lokasi.nama}</strong>
                <span>${formatKategori(lokasi.kategori)}</span>
            </div>
        `;

        item.addEventListener("click", function() {
            let marker = markerById[lokasi.id];

            if (!marker) {
                marker = buatMarker(lokasi);
                markerLayer.addLayer(marker);
            }

            map.setView(
                [Number(lokasi.latitude), Number(lokasi.longitude)],
                17,
                { animate: true }
            );

            setTimeout(function() {
                if (markerById[lokasi.id]) {
                    markerById[lokasi.id].openPopup();
                }
            }, 300);

            if (window.innerWidth <= 768) {
                tutupSidebarMobile();
            }
        });

        container.appendChild(item);
    });
}


// =====================================================
// 21. EMOJI KATEGORI
// =====================================================

function getEmojiKategori(kategori) {
    const config = kategoriConfig[kategori.toLowerCase()];
    if (config) {
        return config.emoji;
    }
    return "📍";
}


// =====================================================
// 22. FORMAT KATEGORI
// =====================================================

function formatKategori(kategori) {
    const config = kategoriConfig[kategori.toLowerCase()];
    if (config) {
        return config.nama;
    }
    return kategori
        .replace(/_/g, " ")
        .replace(/\b\w/g, function(char) {
            return char.toUpperCase();
        });
}


// =====================================================
// 23. SEARCH
// =====================================================

function aktifkanSearch() {
    const searchBox = document.getElementById("searchBox");
    const clearBtn = document.getElementById("clearSearch");
    const searchResults = document.getElementById("searchResults");

    if (!searchBox) return;

    function updateClearButton() {
        if (clearBtn) {
            clearBtn.style.display =
                searchBox.value.trim().length > 0 ? "block" : "none";
        }
    }

    function resetSearch() {
        searchBox.value = "";
        updateClearButton();

        if (searchResults) {
            searchResults.style.display = "none";
            searchResults.innerHTML = "";
        }

        lihatSemuaLokasi();
    }

    searchBox.addEventListener("input", function() {
        const keyword = searchBox.value.trim().toLowerCase();
        updateClearButton();

        if (!keyword) {
            if (searchResults) {
                searchResults.style.display = "none";
            }
            lihatSemuaLokasi();
            return;
        }

        const hasil = semuaLokasi.filter(function(lokasi) {
            return (
                String(lokasi.nama || "").toLowerCase().includes(keyword) ||
                String(lokasi.kategori || "").toLowerCase().includes(keyword) ||
                String(lokasi.alamat || "").toLowerCase().includes(keyword) ||
                String(lokasi.deskripsi || "").toLowerCase().includes(keyword)
            );
        });

        if (searchResults) {
            searchResults.style.display = "block";
            buatDaftarLokasi(hasil);
        }

        markerLayer.clearLayers();
        markerById = {};

        hasil.forEach(function(lokasi) {
            const marker = buatMarker(lokasi);
            markerLayer.addLayer(marker);
        });
    });

    if (clearBtn) {
        clearBtn.addEventListener("click", resetSearch);
    }
}


// =====================================================
// 24. SCALE BAR
// =====================================================

L.control.scale({
    imperial: false,
    position: "bottomleft"
}).addTo(map);


// =====================================================
// 25. TOMBOL HOME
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

        const button = L.DomUtil.create("button", "", container);
        button.innerHTML = "⌂";
        button.title = "Kembali ke Nagari Koto Baru";
        button.type = "button";
        button.style.width = "44px";
        button.style.height = "44px";
        button.style.fontSize = "22px";
        button.style.cursor = "pointer";
        button.style.backgroundColor = "white";
        button.style.border = "none";

        L.DomEvent.disableClickPropagation(button);

        button.addEventListener("click", function() {
            if (batasNagari) {
                map.fitBounds(batasNagari.getBounds(), {
                    padding: [30, 30]
                });
            }
        });

        return container;
    }
});

map.addControl(new HomeControl());


// =====================================================
// 26. TOMBOL FULLSCREEN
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

        const button = L.DomUtil.create("button", "", container);
        button.innerHTML = "⛶";
        button.title = "Layar penuh";
        button.type = "button";
        button.style.width = "44px";
        button.style.height = "44px";
        button.style.fontSize = "20px";
        button.style.cursor = "pointer";
        button.style.backgroundColor = "white";
        button.style.border = "none";

        L.DomEvent.disableClickPropagation(button);

        button.addEventListener("click", function() {
            const mapElement = document.getElementById("map");

            if (!document.fullscreenElement) {
                if (mapElement.requestFullscreen) {
                    mapElement.requestFullscreen();
                }
            } else {
                document.exitFullscreen();
            }
        });

        return container;
    }
});

map.addControl(new FullscreenControl());


// =====================================================
// 27. TOMBOL LOKASI SAYA
// =====================================================

const LocateControl = L.Control.extend({
    options: {
        position: "topleft"
    },

    onAdd: function() {
        const container = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        const button = L.DomUtil.create("button", "", container);
        button.innerHTML = "⌖";
        button.title = "Tampilkan lokasi saya";
        button.type = "button";
        button.style.width = "44px";
        button.style.height = "44px";
        button.style.fontSize = "22px";
        button.style.cursor = "pointer";
        button.style.backgroundColor = "white";
        button.style.border = "none";

        L.DomEvent.disableClickPropagation(button);

        button.addEventListener("click", function() {
            if (!navigator.geolocation) {
                alert("Browser tidak mendukung lokasi.");
                return;
            }

            button.innerHTML = "⏳";

            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    map.setView([lat, lng], 16, { animate: true });

                    L.marker([lat, lng], {
                        icon: L.divIcon({
                            className: "my-location-wrapper",
                            html: `<div class="my-location-marker">●</div>`,
                            iconSize: [30, 30],
                            iconAnchor: [15, 15]
                        })
                    })
                    .addTo(map)
                    .bindPopup(`
                        <div class="user-location-popup">
                            <strong>Lokasi Anda</strong><br>
                            Lat: ${lat.toFixed(6)}<br>
                            Lng: ${lng.toFixed(6)}
                        </div>
                    `)
                    .openPopup();

                    button.innerHTML = "⌖";
                },
                function(error) {
                    console.error("Geolocation error:", error);
                    button.innerHTML = "⌖";

                    let pesan = "Lokasi tidak dapat ditemukan.";
                    if (error.code === 1) {
                        pesan = "Izin lokasi ditolak. Silakan izinkan akses lokasi pada browser.";
                    } else if (error.code === 2) {
                        pesan = "Lokasi tidak tersedia.";
                    } else if (error.code === 3) {
                        pesan = "Waktu pencarian lokasi habis.";
                    }

                    alert(pesan);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });

        return container;
    }
});

map.addControl(new LocateControl());


// =====================================================
// 28. KOORDINAT MOUSE
// =====================================================

map.on("mousemove", function(e) {
    const coordinate = document.getElementById("coordinate");
    if (!coordinate || window.innerWidth <= 768) return;

    coordinate.innerHTML = `
        <strong>Koordinat</strong><br>
        Lat: ${e.latlng.lat.toFixed(6)}<br>
        Lng: ${e.latlng.lng.toFixed(6)}
    `;
});


// =====================================================
// 29. KOORDINAT AWAL
// =====================================================

const coordinate = document.getElementById("coordinate");
if (coordinate) {
    coordinate.innerHTML = `
        <strong>Koordinat</strong><br>
        Gerakkan mouse di atas peta
    `;
}


// =====================================================
// 30. LOADING
// =====================================================

function hideLoading() {
    const loading = document.getElementById("loading");
    if (loading) {
        loading.style.display = "none";
    }
}

function showLoadingError(error) {
    const loading = document.getElementById("loading");
    if (!loading) return;

    loading.innerHTML = `
        <div>
            <strong>Gagal memuat WebGIS</strong><br>
            <small>${error.message}</small>
        </div>
    `;
}


// =====================================================
// 31. DRAWER SIDEBAR MOBILE
// =====================================================

function inisialisasiSidebarMobile() {
    const toggleBtn = document.getElementById("sidebarToggle");
    const closeBtn = document.getElementById("closeSidebar");
    const overlay = document.getElementById("sidebarOverlay");

    if (toggleBtn) {
        toggleBtn.addEventListener("click", bukaSidebarMobile);
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", tutupSidebarMobile);
    }

    if (overlay) {
        overlay.addEventListener("click", tutupSidebarMobile);
    }
}

function bukaSidebarMobile() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    if (sidebar && overlay) {
        sidebar.classList.add("active");
        overlay.classList.add("active");
    }
}

function tutupSidebarMobile() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    if (sidebar && overlay) {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");

        setTimeout(function() {
            map.invalidateSize();
        }, 300);
    }
}


// =====================================================
// 32. INISIALISASI APLIKASI
// =====================================================

Promise.all([
    loadBatasNagari(),
    loadLokasi()
])
.then(function() {
    aktifkanTombolKategori();
    aktifkanSearch();
    lihatSemuaLokasi();
    inisialisasiSidebarMobile();
    hideLoading();

    console.log("WebGIS Nagari Koto Baru berhasil dijalankan.");
})
.catch(function(error) {
    console.error("Gagal menjalankan WebGIS:", error);
    showLoadingError(error);
});