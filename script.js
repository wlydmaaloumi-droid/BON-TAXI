(() => {
  "use strict";

  // رقم واتساب الشركة بصيغة دولية، دون علامة + أو مسافات.
  const COMPANY_WHATSAPP = "22246514541";

  const form = document.getElementById("taxiForm");
  const languageButton = document.getElementById("languageButton");
  const locationButton = document.getElementById("locationButton");
  const locationStatus = document.getElementById("locationStatus");
  const destination = document.getElementById("destination");
  const otherField = document.getElementById("otherDestinationField");
  const otherInput = document.getElementById("otherDestination");
  const message = document.getElementById("message");

  let language = "ar";
  let currentLocation = null;

  const words = {
    ar: {
      title: "BON TAXI - تمبدغة",
      languageButton: "Français",
      locating: "جارٍ تحديد موقعك...",
      locationReady: "تم تحديد موقعك. أُضيف إلى الطلب.",
      locationDenied: "تعذر تحديد الموقع. يمكنك إرسال الطلب بدونه.",
      unsupported: "متصفحك لا يدعم تحديد الموقع.",
      locationError: "حدث خطأ في تحديد الموقع. يمكنك المتابعة بدونه.",
      requiredOther: "يرجى كتابة الوجهة الأخرى.",
      sent: "سيتم فتح واتساب لإرسال طلبك إلى الشركة.",
      request: "طلب سيارة جديد - BON TAXI",
      name: "الاسم",
      phone: "رقم الهاتف",
      pickup: "مكان الانطلاق",
      destination: "الوجهة",
      price: "السعر",
      priceValue: "تؤكده الشركة قبل الرحلة",
      location: "موقع الانطلاق على الخريطة",
      note: "يرجى تأكيد استلام الطلب والتواصل مع الزبون لتأكيد السعر والسائق."
    },
    fr: {
      title: "BON TAXI - Timbédra",
      languageButton: "العربية",
      locating: "Localisation en cours...",
      locationReady: "Position ajoutée à la demande.",
      locationDenied: "Position indisponible. Vous pouvez envoyer sans localisation.",
      unsupported: "Votre navigateur ne prend pas en charge la géolocalisation.",
      locationError: "Erreur de localisation. Vous pouvez continuer sans position.",
      requiredOther: "Veuillez préciser l'autre destination.",
      sent: "WhatsApp va s'ouvrir pour envoyer votre demande à la société.",
      request: "Nouvelle demande de course - BON TAXI",
      name: "Nom",
      phone: "Téléphone",
      pickup: "Lieu de départ",
      destination: "Destination",
      price: "Tarif",
      priceValue: "Confirmé par la société avant la course",
      location: "Position de départ sur la carte",
      note: "Veuillez confirmer la réception et contacter le client pour confirmer le tarif et le chauffeur."
    }
  };

  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    document.title = words[next].title;
    languageButton.textContent = words[next].languageButton;
    document.querySelectorAll("[data-ar][data-fr]").forEach((el) => {
      el.textContent = el.dataset[next];
    });
    if (currentLocation) locationStatus.textContent = words[next].locationReady;
  }

  languageButton.addEventListener("click", () => {
    setLanguage(language === "ar" ? "fr" : "ar");
  });

  destination.addEventListener("change", () => {
    const isOther = destination.value === "وجهة أخرى";
    otherField.hidden = !isOther;
    otherInput.required = isOther;
    if (!isOther) otherInput.value = "";
  });

  locationButton.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      locationStatus.textContent = words[language].unsupported;
      return;
    }
    locationStatus.textContent = words[language].locating;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        currentLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        locationStatus.textContent = words[language].locationReady;
      },
      (error) => {
        currentLocation = null;
        locationStatus.textContent = error && error.code === 1
          ? words[language].locationDenied
          : words[language].locationError;
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const selectedDestination = destination.value === "وجهة أخرى"
      ? String(data.get("otherDestination") || "").trim()
      : destination.options[destination.selectedIndex].dataset[language] || destination.value;

    if (!selectedDestination) {
      otherInput.focus();
      message.textContent = words[language].requiredOther;
      return;
    }

    const lines = [
      words[language].request,
      "-------------------------",
      `${words[language].name}: ${String(data.get("name")).trim()}`,
      `${words[language].phone}: ${String(data.get("phone")).trim()}`,
      `${words[language].pickup}: ${String(data.get("pickup")).trim()}`,
      `${words[language].destination}: ${selectedDestination}`,
      `${words[language].price}: ${words[language].priceValue}`,
      "-------------------------",
      words[language].note
    ];

    if (currentLocation) {
      const map = `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`;
      lines.push(`${words[language].location}: ${map}`);
    }

    const url = `https://wa.me/${COMPANY_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
    message.textContent = words[language].sent;
    window.location.href = url;
  });

  // لا يوجد قبول آلي: الشركة تتلقى الطلب وتنسق يدوياً مع السائق.
  setLanguage("ar");
})();