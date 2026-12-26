(() => {
  "use strict";

  const WHATSAPP_NUMBER = "22246514541";
  const form = document.getElementById("taxiForm");
  const destination = document.getElementById("destination");
  const price = document.getElementById("price");
  const priceRow = document.getElementById("priceRow");
  const languageButton = document.getElementById("languageButton");
  const locationButton = document.getElementById("locationButton");
  const locationStatus = document.getElementById("locationStatus");
  const message = document.getElementById("message");

  let language = "ar";
  let currentLocation = null;

  const translations = {
    ar: {
      pageTitle: "BON TAXI - تمبدغة",
      pricePending: "اختر الوجهة لعرض السعر",
      priceToConfirm: "يحدد السعر من طرف الشركة",
      priceLabel: "أوقية قديمة",
      locating: "جارٍ تحديد موقعك...",
      locationReady: "تم تحديد موقعك بنجاح.",
      locationDenied: "تعذر تحديد الموقع. يمكنك متابعة الطلب دون الموقع.",
      locationUnsupported: "المتصفح لا يدعم تحديد الموقع.",
      locationError: "حدث خطأ أثناء تحديد الموقع. يمكنك متابعة الطلب دون الموقع."
    },
    fr: {
      pageTitle: "BON TAXI - Timbédra",
      pricePending: "Choisissez une destination pour afficher le tarif",
      priceToConfirm: "Tarif à confirmer par la société",
      priceLabel: "anciennes ouguiyas",
      locating: "Localisation en cours...",
      locationReady: "Votre position a été obtenue.",
      locationDenied: "Position indisponible. Vous pouvez continuer sans localisation.",
      locationUnsupported: "La géolocalisation n'est pas prise en charge.",
      locationError: "Erreur de localisation. Vous pouvez continuer sans position."
    }
  };

  function setLanguage(nextLanguage) {
    language = nextLanguage;
    document.documentElement.lang = nextLanguage;
    document.documentElement.dir = nextLanguage === "ar" ? "rtl" : "ltr";
    document.title = translations[nextLanguage].pageTitle;

    document.querySelectorAll("[data-ar][data-fr]").forEach((element) => {
      element.textContent = element.dataset[nextLanguage];
    });
    updatePrice();
    if (currentLocation) {
      locationStatus.textContent = translations[language].locationReady;
    }
  }

  function updatePrice() {
    const selected = destination.options[destination.selectedIndex];
    const amount = selected && selected.dataset.price;

    if (amount) {
      price.textContent = `${amount} ${translations[language].priceLabel}`;
      priceRow.classList.add("has-price");
      return;
    }

    priceRow.classList.remove("has-price");
    price.textContent = selected && selected.value === "other"
      ? translations[language].priceToConfirm
      : translations[language].pricePending;
  }

  destination.addEventListener("change", updatePrice);
  languageButton.addEventListener("click", () => {
    setLanguage(language === "ar" ? "fr" : "ar");
  });

  locationButton.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      locationStatus.textContent = translations[language].locationUnsupported;
      return;
    }

    locationStatus.textContent = translations[language].locating;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        currentLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        locationStatus.textContent = translations[language].locationReady;
      },
      () => {
        currentLocation = null;
        locationStatus.textContent = translations[language].locationDenied;
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const selected = destination.options[destination.selectedIndex];
    const isArabic = language === "ar";
    const amount = selected.dataset.price;
    const shownPrice = amount
      ? `${amount} ${translations[language].priceLabel}`
      : translations[language].priceToConfirm;

    const lines = [
      isArabic ? "طلب سيارة جديد - BON TAXI" : "Nouvelle demande - BON TAXI",
      `${isArabic ? "الاسم" : "Nom"}: ${form.elements.name.value.trim()}`,
      `${isArabic ? "رقم الهاتف" : "Téléphone"}: ${form.elements.phone.value.trim()}`,
      `${isArabic ? "الوجهة" : "Destination"}: ${selected.dataset[language] || selected.textContent}`,
      `${isArabic ? "السعر" : "Prix"}: ${shownPrice}`
    ];

    if (currentLocation) {
      const mapUrl = `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`;
      lines.push(`${isArabic ? "موقعي" : "Ma position"}: ${mapUrl}`);
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.location.href = whatsappUrl;
  });

  updatePrice();
})();
