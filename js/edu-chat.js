(function () {
  const number = (value) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(value) || 0);

  function currentData() {
    return window.eduFunnelLiveData || window.eduFunnelData || null;
  }

  function channelNameFromQuestion(question, sources) {
    const q = question.toLowerCase();
    const aliases = [
      ["Google Ads", ["google ads", "google"]],
      ["Instagram", ["instagram", "ig"]],
      ["Twitter/X", ["twitter", "x/twitter"]],
      ["Website", ["website", "web"]]
    ];
    const match = aliases.find(([, words]) => words.some((word) => q.includes(word)));
    if (!match) return null;
    return (sources || []).find((item) => item.name === match[0]) || null;
  }

  function answer(question) {
    const data = currentData();
    if (!data || !data.summary) {
      return "Data dashboard belum selesai dimuat. Coba lagi sebentar lagi.";
    }

    const q = question.toLowerCase();
    const summary = data.summary;
    const sources = Array.isArray(data.sources) ? data.sources : [];
    const channel = channelNameFromQuestion(q, sources);

    if (/\b(halo|hai|hi|hello|pagi|siang|sore|malam)\b/.test(q)) {
      return "Halo! Saya bisa membantu membaca data funnel penerimaan EduFunnel. Coba tanya total pendaftar, jumlah yang berkuliah, conversion rate, atau perbandingan kanal.";
    }

    if (/kampus|universit|perguruan tinggi|fakultas|jurusan|program studi|prodi/.test(q)) {
      return "Data yang tersedia saat ini berisi funnel penerimaan dan kanal pemasaran, bukan daftar kampus, fakultas, atau program studi. Saya belum bisa memberi informasi kampus dari dataset ini.";
    }

    if (channel) {
      const metric = /berkuliah|diterima|kuliah/.test(q) ? "berkuliah"
        : /daftar ulang|registrasi ulang/.test(q) ? "daftar_ulang"
        : /tes|test|seleksi/.test(q) ? "test"
        : /daftar|pendaftar/.test(q) ? "daftar"
        : "pengunjung";
      const label = { pengunjung: "pengunjung", daftar: "pendaftar", test: "peserta tes", daftar_ulang: "daftar ulang", berkuliah: "yang berkuliah" }[metric];
      const details = `${channel.name}: ${number(channel[metric])} ${label}.`;
      if (/conversion|konversi/.test(q)) return `${channel.name} memiliki conversion rate ${number(channel.conversion_rate)}%.`;
      return details;
    }

    if (/conversion|konversi|persentase|rasio/.test(q)) {
      const rate = summary.total_pengunjung
        ? (summary.total_berkuliah / summary.total_pengunjung) * 100
        : 0;
      const top = sources.slice().sort((a, b) => Number(b.conversion_rate) - Number(a.conversion_rate))[0];
      return `Conversion rate keseluruhan dari pengunjung sampai berkuliah adalah ${number(rate)}% (${number(summary.total_berkuliah)} dari ${number(summary.total_pengunjung)} pengunjung).${top ? ` Kanal dengan conversion rate tertinggi adalah ${top.name}, ${number(top.conversion_rate)}%.` : ""}`;
    }

    if (/kanal|channel|sumber|marketing|pemasaran|terbaik|tertinggi|terendah/.test(q)) {
      if (!sources.length) return "Rincian kanal belum tersedia pada data dashboard yang dimuat.";
      const ranked = sources.slice().sort((a, b) => Number(b.conversion_rate) - Number(a.conversion_rate));
      return `Perbandingan conversion rate kanal: ${ranked.map((item) => `${item.name} ${number(item.conversion_rate)}%`).join(", ")}. Kanal tertinggi adalah ${ranked[0].name}.`;
    }

    const requested = [
      [/pengunjung|visitor/, "total_pengunjung", "pengunjung"],
      [/daftar ulang|registrasi ulang/, "total_daftar_ulang", "daftar ulang"],
      [/pendaftar|mendaftar|total daftar/, "total_daftar", "pendaftar"],
      [/tes|test|seleksi/, "total_test", "peserta tes"],
      [/berkuliah|yang kuliah|mahasiswa/, "total_berkuliah", "yang berkuliah"]
    ].find(([pattern]) => pattern.test(q));

    if (requested) {
      return `Data funnel ${data.metadata?.period || "tersedia"}: ${number(summary[requested[1]])} ${requested[2]}.`;
    }

    if (/ringkasan|summary|funnel|data|berapa|total/.test(q)) {
      return `Ringkasan funnel ${data.metadata?.period || "tersedia"}: ${number(summary.total_pengunjung)} pengunjung, ${number(summary.total_daftar)} pendaftar, ${number(summary.total_test)} peserta tes, ${number(summary.total_daftar_ulang)} daftar ulang, dan ${number(summary.total_berkuliah)} yang berkuliah.`;
    }

    return "Saya bisa menjawab pertanyaan tentang jumlah pengunjung, pendaftar, peserta tes, daftar ulang, yang berkuliah, conversion rate, dan kanal pemasaran. Dataset saat ini tidak berisi profil kampus.";
  }

  function addMessage(list, text, role) {
    const item = document.createElement("div");
    item.className = `edu-chat-message ${role}`;
    item.textContent = text;
    list.appendChild(item);
    list.scrollTop = list.scrollHeight;
  }

  window.initN8nChat = function () {
    if (document.querySelector(".edu-chat-launcher")) return;

    const launcher = document.createElement("button");
    launcher.className = "edu-chat-launcher";
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Buka asisten EduFunnel");
    launcher.textContent = "✦";

    const panel = document.createElement("section");
    panel.className = "edu-chat-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "EduFunnel Assistant");
    panel.innerHTML = `
      <header class="edu-chat-header"><h2>EduFunnel Assistant</h2><p>Jawaban berdasarkan data funnel yang tersedia</p></header>
      <div class="edu-chat-messages" aria-live="polite"></div>
      <form class="edu-chat-form"><input type="text" aria-label="Tulis pertanyaan" placeholder="Tanya tentang data funnel..." autocomplete="off" /><button type="submit">Kirim</button></form>
    `;

    const list = panel.querySelector(".edu-chat-messages");
    const form = panel.querySelector("form");
    const input = panel.querySelector("input");
    addMessage(list, "Halo! Tanyakan data funnel penerimaan mahasiswa, conversion rate, atau kanal pemasaran.", "assistant");

    launcher.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) input.focus();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      addMessage(list, question, "user");
      input.value = "";
      addMessage(list, answer(question), "assistant");
    });

    document.body.append(launcher, panel);
  };
})();
