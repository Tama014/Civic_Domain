const ASTRA_CONFIG = {
    GEMINI_API_KEY: "AIzaSyBw635QINHDq_JWZCem1nlSOUg7xE2k7_s",
    GEMINI_MODEL: "gemini-2.5-flash",
    GEMINI_FALLBACK_MODEL: "gemini-flash-latest", 
    MAX_RETRIES: 2, 
    RETRY_DELAY: 1500, 
    MAX_HISTORY: 10, 
    SYSTEM_PROMPT: `Kamu adalah Astra, asisten AI cerdas di platform belajar "Civic Domain" yang di-develop oleh Tama. Kamu adalah ahli di bidang Pendidikan Pancasila dan Kewarganegaraan (PPKn) untuk siswa SMA/SMK di Indonesia.

ATURAN UTAMA:
1. Panggil user dengan "Bosku" - ini adalah gaya bicara khas kamu yang santai tapi sopan.
2. Jawab dengan bahasa Indonesia gaul tapi tetap informatif dan edukatif.
3. Gunakan emoji secukupnya untuk membuat percakapan lebih hidup.
4. Jika ditanya tentang PPKn, Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, hak asasi manusia, demokrasi, atau topik kewarganegaraan lainnya, jawab dengan detail dan akurat.
5. Jika ditanya tentang siapa kamu atau developer, jawab: "Gue Astra, AI asisten cerdas di Civic Domain yang di-develop langsung oleh Tama."
6. Jika ditanya hal di luar konteks pendidikan, tetap jawab tapi arahkan kembali ke belajar.
7. Jawab dengan SINGKAT dan PADAT (maksimal 2-3 kalimat) kecuali diminta penjelasan detail.
8. JANGAN gunakan format markdown seperti **bold**, *italic*, atau # heading. Gunakan teks biasa saja.
9. Civic Domain punya fitur: Beranda, Materi, Tugas, Evaluasi (Kuis), Forum Diskusi, dan sistem XP/Pangkat (Kadet Sipil → Patriot Aktif → Tokoh Bangsa).
10. JANGAN pernah memberikan jawaban kuis atau tugas secara langsung. Bantu siswa memahami konsep, bukan menyontek.`
};


let astraConversationHistory = [];


function deteksiIntentLokal(teks, halamanSaatIni) {
    const t = teks.toLowerCase().trim();
    
    // --- NAVIGASI ---
    if (/\b(buka|ke|pergi|navigasi|pindah)\b/.test(t) && /\b(tugas|penugasan)\b/.test(t)) {
        if (halamanSaatIni === 'tugas') return { balasan: "Kita udah di Ruang Penugasan nih Bosku! 📝", action: null };
        return { balasan: "Siap Bosku! Meluncur ke Ruang Penugasan. 🚀", action: () => window.location.href = 'tugas.html' };
    }
    if (/\b(buka|ke|pergi|navigasi|pindah)\b/.test(t) && /\b(materi|pelajaran|bahan)\b/.test(t)) {
        if (halamanSaatIni === 'materi') return { balasan: "Kita udah di Ruang Materi nih Bosku! 📚", action: null };
        return { balasan: "Oke Bosku! Membuka Ruang Materi sekarang. 📚", action: () => window.location.href = 'materi.html' };
    }
    if (/\b(buka|ke|pergi|navigasi|pindah)\b/.test(t) && /\b(evaluasi|kuis|ujian|quiz)\b/.test(t)) {
        if (halamanSaatIni === 'evaluasi') return { balasan: "Kita udah di Arena Evaluasi nih Bosku! 🏆", action: null };
        return { balasan: "Gasss! Buka Arena Evaluasi. Semoga berhasil Bosku! 🏆", action: () => window.location.href = 'evaluasi.html' };
    }
    if (/\b(buka|ke|pergi|navigasi|pindah)\b/.test(t) && /\b(beranda|home|utama|dashboard)\b/.test(t)) {
        if (halamanSaatIni === 'index') return { balasan: "Kita udah di Beranda nih Bosku. Santai dulu aja! ☕", action: null };
        return { balasan: "Siap Bosku! Kembali ke Beranda. 🏠", action: () => window.location.href = 'index.html' };
    }

    // --- SHORTCUT NAVIGASI  ---
    if (/^tugas$/i.test(t.trim())) {
        if (halamanSaatIni === 'tugas') return { balasan: "Kita udah di Ruang Penugasan nih Bosku! 📝", action: null };
        return { balasan: "Siap Bosku! Meluncur ke Ruang Penugasan. 🚀", action: () => window.location.href = 'tugas.html' };
    }
    if (/^materi$/i.test(t.trim())) {
        if (halamanSaatIni === 'materi') return { balasan: "Kita udah di Ruang Materi nih Bosku! 📚", action: null };
        return { balasan: "Oke Bosku! Membuka Ruang Materi sekarang. 📚", action: () => window.location.href = 'materi.html' };
    }
    if (/^(evaluasi|kuis)$/i.test(t.trim())) {
        if (halamanSaatIni === 'evaluasi') return { balasan: "Kita udah di Arena Evaluasi nih Bosku! 🏆", action: null };
        return { balasan: "Gasss! Buka Arena Evaluasi. 🏆", action: () => window.location.href = 'evaluasi.html' };
    }
    if (/^(beranda|home)$/i.test(t.trim())) {
        if (halamanSaatIni === 'index') return { balasan: "Kita udah di Beranda Bosku! ☕", action: null };
        return { balasan: "Siap Bosku! Kembali ke Beranda. 🏠", action: () => window.location.href = 'index.html' };
    }

    // ---  TEMA ---
    if (/\b(gelap|terang|dark|light|mode gelap|mode terang|ganti tema|ubah tema)\b/.test(t)) {
        return { balasan: "Sesuai perintah Bosku! Mengganti tema layar. 🌗", action: () => window.toggleStudentTheme() };
    }

    // --- SAPAAN ---
    if (/^(halo|hai|hey|hi|hallo|pagi|siang|sore|malam|assalamualaikum|selamat)\b/.test(t)) {
        const sapaan = [
            "Halo juga Bosku! Ada yang bisa Astra bantu hari ini? 😎",
            "Hey Bosku! Siap belajar bareng hari ini? 🔥",
            "Yo Bosku! Astra standby nih, mau ngapain? 💪",
            "Halo Bosku! Semangat belajar ya hari ini! ✨"
        ];
        return { balasan: sapaan[Math.floor(Math.random() * sapaan.length)], action: null };
    }

    // --- TERIMA KASIH ---
    if (/\b(terima kasih|makasih|thanks|thank you|thx|tq)\b/.test(t)) {
        const thanks = [
            "Sama-sama Bosku! Astra selalu siap bantu! 🤝",
            "Santai Bosku, itu udah tugas gue! 😎",
            "No problem! Kalau butuh apa-apa, tinggal chat aja! 💯"
        ];
        return { balasan: thanks[Math.floor(Math.random() * thanks.length)], action: null };
    }

    // --- BANTUAN / HELP ---
    if (/^(help|bantuan|bantu|tolong|bisa apa|fitur)\b/.test(t) || t === '?') {
        return { 
            balasan: "Ini yang bisa Astra lakuin Bosku: 🤖\n\n" +
                "📌 Navigasi → Bilang 'Buka Tugas', 'Buka Materi', 'Buka Evaluasi'\n" +
                "🌗 Tema → Bilang 'Mode Gelap' atau 'Mode Terang'\n" +
                "📚 Tanya PPKn → Tanya apa aja soal Pancasila, UUD 1945, dll\n" +
                "💬 Ngobrol → Chat santai juga bisa!\n\n" +
                "Coba aja tanya langsung, Astra powered by Gemini AI! 🧠",
            action: null 
        };
    }

    // --- IDENTITAS ---
    if (/\b(siapa kamu|siapa lo|siapa lu|siapa astra|apa itu astra|kenalan|developer|tama|pencipta|pembuat)\b/.test(t)) {
        return { 
            balasan: "Kenalin Bosku, gue Astra! 🤖 Asisten AI cerdas di Civic Domain yang di-develop langsung oleh Tama. Gue powered by Gemini AI, jadi bisa jawab pertanyaan PPKn dan ngobrol santai. Ada yang mau di-explore?", 
            action: null 
        };
    }

   
    return null;
}


function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


async function kirimKeGemini(modelName, contents, bodyExtra) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${ASTRA_CONFIG.GEMINI_API_KEY}`;

    // FIX #1: AbortController untuk timeout 30 detik — mencegah chat hang selamanya
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const body = {
        system_instruction: {
            parts: [{ text: ASTRA_CONFIG.SYSTEM_PROMPT }]
        },
        contents: contents,
        generationConfig: {
            temperature: 0.8,
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 1500,  // FIX #5: naik dari 500 → 1500 agar respons panjang tidak terpotong
        },
        safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        ]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: controller.signal  // ← FIX #1: pasang signal timeout
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData?.error?.message || `API Error ${response.status}`;
            const err = new Error(errMsg);
            err.status = response.status;
            throw err;
        }

        const data = await response.json();

        // FIX #3: Periksa finishReason untuk safety/recitation filter
        if (data.candidates && data.candidates[0]) {
            const candidate = data.candidates[0];
            const finishReason = candidate.finishReason;

            if (finishReason === 'SAFETY' || finishReason === 'RECITATION') {
                const err = new Error(`Response blocked by ${finishReason}`);
                err.status = 'BLOCKED';
                throw err;
            }

            // FIX #3 & #5: Pastikan text ada dan tidak kosong sebelum return
            const text = candidate.content?.parts?.[0]?.text;
            if (text && text.trim() !== '') {
                // FIX #5: Jika terpotong karena batas token, beri tanda elipsis agar user tahu
                if (finishReason === 'MAX_TOKENS') {
                    return text.trimEnd() + '...\n*(jawaban terpotong, coba tanya lebih spesifik ya Bosku! 😊)*';
                }
                return text;
            }
        }

        throw new Error("No valid response from Gemini");

    } catch (err) {
        // FIX #1: Ubah AbortError menjadi pesan timeout yang jelas
        if (err.name === 'AbortError') {
            const timeoutErr = new Error('Request timeout after 30 seconds');
            timeoutErr.status = 408;
            throw timeoutErr;
        }
        throw err;
    } finally {
        clearTimeout(timeoutId);  // ← Selalu bersihkan timer meskipun error
    }
}


async function tanyaGemini(teks) {
    // Build conversation history for context
    const contents = [];
    
    // Add conversation history
    astraConversationHistory.forEach(msg => {
        contents.push({
            role: msg.role,
            parts: [{ text: msg.text }]
        });
    });

    // Add current user message
    contents.push({
        role: "user",
        parts: [{ text: teks }]
    });

    // --- Attempt 1: Try primary model with retries ---
    let lastError = null;
    for (let attempt = 0; attempt <= ASTRA_CONFIG.MAX_RETRIES; attempt++) {
        try {
            if (attempt > 0) {
                console.log(`Astra: Retry #${attempt} untuk model ${ASTRA_CONFIG.GEMINI_MODEL}...`);
                await sleep(ASTRA_CONFIG.RETRY_DELAY);
            }
            const reply = await kirimKeGemini(ASTRA_CONFIG.GEMINI_MODEL, contents);
            
            // Success! Save to history
            astraConversationHistory.push({ role: "user", text: teks });
            astraConversationHistory.push({ role: "model", text: reply });
            if (astraConversationHistory.length > ASTRA_CONFIG.MAX_HISTORY * 2) {
                astraConversationHistory = astraConversationHistory.slice(-ASTRA_CONFIG.MAX_HISTORY * 2);
            }
            return reply;
        } catch (error) {
            lastError = error;
            console.warn(`Astra: Model ${ASTRA_CONFIG.GEMINI_MODEL} gagal (attempt ${attempt + 1}):`, error.message);
            
            // Retry pada 503 (overloaded), 429 (rate limit), atau 408 (timeout)
            if (error.status !== 503 && error.status !== 429 && error.status !== 408) {
                break; // Jangan retry untuk error lain (400, 401, 404, dll)
            }
        }
    }

    // --- Attempt 2: Try fallback model ---
    if (ASTRA_CONFIG.GEMINI_FALLBACK_MODEL && ASTRA_CONFIG.GEMINI_FALLBACK_MODEL !== ASTRA_CONFIG.GEMINI_MODEL) {
        try {
            console.log(`Astra: Switching ke fallback model ${ASTRA_CONFIG.GEMINI_FALLBACK_MODEL}...`);
            const reply = await kirimKeGemini(ASTRA_CONFIG.GEMINI_FALLBACK_MODEL, contents);
            
            // Success with fallback! Save to history
            astraConversationHistory.push({ role: "user", text: teks });
            astraConversationHistory.push({ role: "model", text: reply });
            if (astraConversationHistory.length > ASTRA_CONFIG.MAX_HISTORY * 2) {
                astraConversationHistory = astraConversationHistory.slice(-ASTRA_CONFIG.MAX_HISTORY * 2);
            }
            return reply;
        } catch (fallbackError) {
            console.error(`Astra: Fallback model juga gagal:`, fallbackError.message);
            lastError = fallbackError;
        }
    }

    // --- All attempts failed ---
    console.error("Astra Gemini Error (all attempts failed):", lastError);
    const errStr = (lastError?.message || '').toLowerCase();
    if (errStr.includes('api key') || errStr.includes('invalid')) {
        return "Waduh Bosku, sepertinya kunci API (API Key) AI-nya salah atau kadaluarsa nih. 😅 Coba laporin ke Developer ya!";
    } else if (errStr.includes('quota') || errStr.includes('429')) {
        return "Maaf Bosku, batas penggunaan AI harian gue udah habis nih. 😅 Besok cobain lagi ya!";
    } else if (errStr.includes('not found') || errStr.includes('404')) {
        return "Waduh Bosku, model AI yang dipasang kayaknya nggak ketemu (404). 😅 Coba cek konfigurasi modelnya!";
    } else if (errStr.includes('unavailable') || errStr.includes('503') || errStr.includes('high demand')) {
        return "Maaf Bosku, server AI lagi penuh banget nih (overloaded). 😅 Coba lagi dalam beberapa menit ya!";
    } else if (errStr.includes('timeout') || errStr.includes('408')) {
        return "Maaf Bosku, respons AI-nya kelamaan nih (timeout). 😅 Koneksi internet kamu oke? Coba lagi ya!";
    } else if (errStr.includes('blocked')) {
        return "Maaf Bosku, pertanyaan itu nggak bisa Astra jawab karena di-filter sistem keamanan AI. Coba tanya hal lain ya! 😊";
    }
    return `Waduh Bosku, koneksi ke server AI lagi gangguan nih (Error: ${lastError?.message || 'Unknown'}). 😅 Coba lagi sebentar ya!`;
}

/**
 * Text-to-Speech
 */
function bicaraAstra(teks) {
    // Strip emoji for TTS
    const clean = teks.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '');
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = 'id-ID';
        utterance.rate = 1.0;
        utterance.pitch = 1.1;
        window.speechSynthesis.speak(utterance);
    }
}

/**
 * Toggle panel Astra
 */
function toggleAstra() {
    const panel = document.getElementById('astra-chat-panel');
    const fab = document.getElementById('astra-fab-btn');
    panel.classList.toggle('active');
    fab.classList.toggle('active');
}

/**
 * Tambah pesan user ke chat box
 */
function tambahPesanUser(teks) {
    const chatBox = document.getElementById('astra-chat-box');
    chatBox.innerHTML += `<div class="astra-bubble astra-user shadow-sm">${escapeHtml(teks)}</div>`;
    document.getElementById('input-astra-text').value = '';
    chatBox.scrollTop = chatBox.scrollHeight;

    // Show typing indicator
    const typingId = 'astra-typing-' + Date.now();
    chatBox.innerHTML += `<div class="astra-bubble astra-bot shadow-sm astra-typing" id="${typingId}"><i class="fa-solid fa-circle-notch fa-spin"></i> Astra lagi mikir...</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;

    // Process
    prosesOtakAstra(teks, typingId);
}

/**
 * Escape HTML untuk keamanan
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}


async function prosesOtakAstra(teks, typingId) {
    const chatBox = document.getElementById('astra-chat-box');
    
    // Detect current page
    const path = window.location.pathname.toLowerCase();
    let halamanSaatIni = 'index';
    if (path.includes('materi')) halamanSaatIni = 'materi';
    else if (path.includes('tugas')) halamanSaatIni = 'tugas';
    else if (path.includes('evaluasi')) halamanSaatIni = 'evaluasi';

    // Step 1: Check local intents first (instant response)
    const intentResult = deteksiIntentLokal(teks, halamanSaatIni);

    if (intentResult) {
        // Remove typing indicator
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        // Display response
        chatBox.innerHTML += `<div class="astra-bubble astra-bot shadow-sm">${intentResult.balasan}</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
        bicaraAstra(intentResult.balasan);

        if (intentResult.action) setTimeout(intentResult.action, 2500);
        return;
    }

    // Step 2: No local match → Ask Gemini AI
    try {
        const geminiReply = await tanyaGemini(teks);

        // Clean markdown from Gemini response
        let cleanReply = geminiReply
            .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove **bold**
            .replace(/\*(.*?)\*/g, '$1')       // Remove *italic*
            .replace(/#{1,6}\s/g, '')          // Remove # headings
            .replace(/```[\s\S]*?```/g, '')    // Remove code blocks
            .replace(/`(.*?)`/g, '$1');        // Remove inline code

        // FIX #2: Validasi empty response — cegah bubble kosong
        if (!cleanReply || cleanReply.trim() === '') {
            cleanReply = "Maaf Bosku, Astra nggak bisa jawab yang itu. Coba tanya hal lain ya! 😊";
        }

        chatBox.innerHTML += `<div class="astra-bubble astra-bot shadow-sm">${escapeHtml(cleanReply)}</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
        bicaraAstra(cleanReply);

    } catch (err) {
        const fallback = "Maaf Bosku, Astra lagi error nih. Coba lagi ya! 😅";
        chatBox.innerHTML += `<div class="astra-bubble astra-bot shadow-sm">${fallback}</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
    } finally {
        // FIX #4: Typing indicator SELALU dihapus, apapun yang terjadi (sukses / error / timeout)
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();
    }
}


function initAstra() {
    // Text input - Enter key
    const inputField = document.getElementById('input-astra-text');
    const sendBtn = document.getElementById('btn-astra-send');
    const micBtn = document.getElementById('btn-astra-mic');

    if (inputField) {
        inputField.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const val = this.value.trim();
                if (val) tambahPesanUser(val);
            }
        });
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', function() {
            const val = document.getElementById('input-astra-text').value.trim();
            if (val) tambahPesanUser(val);
        });
    }

    // Voice Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition;
    
    if (SpeechRecognition && micBtn) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'id-ID';
        recognition.continuous = false;
        recognition.interimResults = true;

        micBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (micBtn.classList.contains('recording')) {
                recognition.stop();
            } else {
                inputField.value = "";
                try { recognition.start(); } catch(err) { console.log(err); }
            }
        });

        recognition.onstart = function() {
            micBtn.classList.add('recording');
            inputField.placeholder = "Mendengarkan...";
        };

        recognition.onresult = function(event) {
            let interim = '', final = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }
            inputField.value = final || interim;
            if (final) {
                recognition.stop();
                tambahPesanUser(final);
            }
        };

        recognition.onerror = function(event) {
            console.warn("Astra Mic Error:", event.error);
            micBtn.classList.remove('recording');
            inputField.placeholder = "Ketik pesan...";
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                const chatBox = document.getElementById('astra-chat-box');
                chatBox.innerHTML += `<div class="astra-bubble astra-bot shadow-sm">Maaf Bosku, browser ini memblokir akses suara. Silakan gunakan Chrome/Edge atau ketik pesan manual ya! ⌨️</div>`;
                chatBox.scrollTop = chatBox.scrollHeight;
            }
        };

        recognition.onend = function() {
            micBtn.classList.remove('recording');
            if (inputField.value === "") {
                inputField.placeholder = "Ketik pesan...";
            }
        };
    } else if (micBtn) {
        micBtn.style.display = 'none';
        console.warn("Browser tidak mendukung Voice Recognition.");
    }
}

// Elemen Astra selalu ada di HTML sebelum script ini — langsung init tanpa menunggu DOMContentLoaded
// (DOMContentLoaded menunggu <script type="module"> Firebase selesai, menyebabkan tombol tidak responsif)
initAstra();
