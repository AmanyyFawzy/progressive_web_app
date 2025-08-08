// active navbar
document.addEventListener("DOMContentLoaded", function() {
    const currentPage = window.location.pathname.split("/").pop(); 
    const navLinks = document.querySelectorAll("nav ul li a");

    navLinks.forEach(link => {
        if(link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });

    const offlineMsg = document.getElementById("offlineMessage");
    if (offlineMsg) {
        offlineMsg.style.display = navigator.onLine ? "none" : "block";

        window.addEventListener('offline', () => {
            offlineMsg.style.display = "block";
        });

        window.addEventListener('online', () => {
            offlineMsg.style.display = "none";
        });
    }
});

// Service Worker logged
if ("serviceWorker" in navigator) {
    navigator.serviceWorker
        .register("/sw.js")
        .then(() => console.log("✅ Service Worker Registered"))
        .catch(err => console.error("❌ Service Worker Error", err));
}

// fetch data from API
const apiUrl = "https://jsonplaceholder.typicode.com/posts";

async function fetchData() {
    try {
        let response = await fetch(apiUrl);
        let data = await response.json();
        document.getElementById("apiData").innerHTML =
            data.slice(0, 5).map(item => `<li>${item.title}</li>`).join("");
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

fetchData();
