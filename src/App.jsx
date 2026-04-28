import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Save,
  Play,
  FileSpreadsheet,
  CheckCircle,
  ArrowLeft,
  Trash2,
  List,
  Type,
  ToggleLeft,
  ClipboardList,
  Users,
  Library,
  LogIn,
  UserPlus,
  LogOut,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  doc,
  getDoc,
  setDoc,
  getDocs,
  deleteDoc,
} from "firebase/firestore";

// --- INITIALIZE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyAOGGIU3LF1iJ4yX7iVOy610ZFxJ64xxXw",
  authDomain: "kuis-q.firebaseapp.com",
  projectId: "kuis-q",
  storageBucket: "kuis-q.firebasestorage.app",
  messagingSenderId: "8906027098",
  appId: "1:8906027098:web:7c466d24d361b232b82863",
  measurementId: "G-GVDE06QK8F",
};

// Langsung inisialisasi tanpa pengecekan bertingkat
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Hapus atau beri tanda komentar pada baris "isConfigMissing" yang lama
const isConfigMissing = false;
const appId = "default-quiz-app";

export default function App() {
  if (isConfigMissing) {
    return <FirebaseSetupGuide />;
  }
  return <MainApp />;
}

function FirebaseSetupGuide() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200 max-w-2xl">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
          <div className="bg-red-100 p-3 rounded-full text-red-600">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Langkah Terakhir: Hubungkan Database!
            </h1>
            <p className="text-sm text-slate-500">
              Aplikasi di CodeSandbox ini membutuhkan database Anda sendiri.
            </p>
          </div>
        </div>

        <div className="space-y-4 text-slate-700">
          <p>
            Error sebelumnya terjadi karena aplikasi ini dipindahkan ke luar
            mode uji coba dan kehilangan koneksi ke database otomatis.
          </p>
          <p>
            Agar aplikasi bisa online dan dibagikan ke siswa,{" "}
            <b>buat database gratis</b> dari Google dengan langkah ini:
          </p>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-sm">
            <ol className="list-decimal ml-4 space-y-3">
              <li>
                Buka{" "}
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 font-bold hover:underline"
                >
                  Firebase Console
                </a>{" "}
                lalu klik <b>"New Project"</b>.
              </li>
              <li>
                Di menu sebelah kiri, buka <b>Build {">"} Firestore Database</b>{" "}
                lalu klik "Create database" (Pilih <b>Test Mode</b>).
              </li>
              <li>
                Buka <b>Build {">"} Authentication</b>, masuk ke tab "Sign-in
                method", pilih dan aktifkan opsi <b>Anonymous</b>.
              </li>
              <li>
                Kembali ke halaman utama (Project Overview), klik ikon Web (
                <code>&lt;/&gt;</code>) untuk menambahkan aplikasi web.
              </li>
              <li>
                Copy kode <code>firebaseConfig</code> yang diberikan, lalu hapus
                tanda komentar (<code>//</code>) dan <b>Paste di baris 7-13</b>{" "}
                pada file <code>App.jsx</code> Anda di CodeSandbox.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState("home"); // home, teacher_auth, teacher_menu, create, take, dashboard, bank, guide
  const [notification, setNotification] = useState("");
  const [editQuizData, setEditQuizData] = useState(null);
  const [teacherUser, setTeacherUser] = useState(null);

  // Firebase Auth Setup (RULE 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
        showNotification("Gagal terhubung ke server autentikasi.");
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-blue-500 rounded-full mb-4"></div>
          <p className="text-gray-500 font-medium">
            Menghubungkan ke server...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => {
              setCurrentView("home");
              setEditQuizData(null);
            }}
          >
            <div className="bg-blue-600 p-2 rounded-lg">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              KuisPintar
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {teacherUser && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-700 hidden sm:block">
                  Halo, {teacherUser.name}
                </span>
                <button
                  onClick={() => {
                    setTeacherUser(null);
                    setCurrentView("home");
                  }}
                  className="text-sm font-medium text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Keluar
                </button>
              </div>
            )}
            {currentView !== "home" && currentView !== "teacher_auth" && (
              <button
                onClick={() => {
                  if (
                    currentView === "create" ||
                    currentView === "bank" ||
                    currentView === "dashboard"
                  ) {
                    setCurrentView("teacher_menu");
                  } else {
                    setCurrentView("home");
                  }
                  setEditQuizData(null);
                }}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors pl-4 border-l border-slate-200"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-bounce">
          {notification}
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto p-4 py-8">
        {currentView === "home" && (
          <HomeView setView={setCurrentView} teacherUser={teacherUser} />
        )}
        {currentView === "teacher_auth" && (
          <TeacherAuthView
            setView={setCurrentView}
            setTeacherUser={setTeacherUser}
            showNotif={showNotification}
          />
        )}
        {currentView === "teacher_menu" && (
          <TeacherMenuView setView={setCurrentView} />
        )}
        {currentView === "create" && (
          <CreateQuizView
            teacherUser={teacherUser}
            setView={setCurrentView}
            showNotif={showNotification}
            initialData={editQuizData}
          />
        )}
        {currentView === "take" && (
          <TakeQuizSetupView
            user={user}
            setView={setCurrentView}
            showNotif={showNotification}
          />
        )}
        {currentView === "dashboard" && (
          <DashboardView
            teacherUser={teacherUser}
            setView={setCurrentView}
            showNotif={showNotification}
          />
        )}
        {currentView === "bank" && (
          <BankSoalView
            teacherUser={teacherUser}
            setView={setCurrentView}
            showNotif={showNotification}
            setEditQuizData={setEditQuizData}
          />
        )}
        {currentView === "guide" && (
          <HostingGuideView setView={setCurrentView} />
        )}
      </main>
    </div>
  );
}

// ==========================================
// VIEW: HOME (PILIH ROLE)
// ==========================================
function HomeView({ setView, teacherUser }) {
  return (
    <div className="flex flex-col items-center justify-center mt-6 space-y-8">
      {/* Peringatan Mode Uji Coba */}

      <div className="text-center max-w-2xl mt-4">
        <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Selamat Datang di KuisPintar
        </h2>
        <p className="text-lg text-slate-600">
          Pilih peran Anda untuk melanjutkan. Guru dapat membuat kuis, Siswa
          dapat langsung mengerjakan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl mt-4">
        {/* Kartu Guru */}
        <div
          className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 hover:shadow-lg transition-all flex flex-col items-center text-center group cursor-pointer"
          onClick={() => setView(teacherUser ? "teacher_menu" : "teacher_auth")}
        >
          <div className="bg-indigo-50 p-6 rounded-full mb-6 group-hover:bg-indigo-100 transition-colors">
            <Users className="w-12 h-12 text-indigo-600" />
          </div>
          <h3 className="text-2xl font-bold mb-3 text-slate-800">Saya Guru</h3>
          <p className="text-slate-500 mb-8 flex-grow">
            Login atau Daftar untuk membuat kuis, mengelola bank soal, dan
            melihat nilai siswa secara aman.
          </p>
          <button className="w-full py-3 bg-indigo-600 group-hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors text-lg shadow-md">
            {teacherUser ? "Masuk ke Dashboard Guru" : "Login / Daftar Guru"}
          </button>
        </div>

        {/* Kartu Siswa */}
        <div
          className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 hover:shadow-lg transition-all flex flex-col items-center text-center group cursor-pointer ring-2 ring-transparent hover:ring-blue-500"
          onClick={() => setView("take")}
        >
          <div className="bg-blue-50 p-6 rounded-full mb-6 group-hover:bg-blue-100 transition-colors">
            <Play className="w-12 h-12 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold mb-3 text-slate-800">Saya Siswa</h3>
          <p className="text-slate-500 mb-8 flex-grow">
            Langsung kerjakan kuis dengan memasukkan kode dari guru Anda. Tidak
            perlu membuat akun.
          </p>
          <button className="w-full py-3 bg-blue-600 group-hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors text-lg shadow-md">
            Mulai Kerjakan Kuis
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: PANDUAN HOSTING (BARU)
// ==========================================
function HostingGuideView({ setView }) {
  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200 mt-4">
      <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-200">
        <Globe className="w-10 h-10 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Cara Membagikan Aplikasi ke Siswa
          </h2>
          <p className="text-slate-500 text-sm">
            Ubah kode ini menjadi website sungguhan yang bisa diakses publik.
          </p>
        </div>
      </div>

      <div className="space-y-6 text-slate-700">
        <p className="text-lg">
          Saat ini Anda berada di dalam lingkungan{" "}
          <span className="font-bold text-amber-600">Private Preview AI</span>.
          Link apa pun dari browser ini <strong>tidak akan berfungsi</strong>{" "}
          jika dikirim ke HP siswa (akan muncul pesan{" "}
          <i>Site can't be reached</i> atau <i>Kuis Tidak Ditemukan</i>).
        </p>

        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
          <h3 className="font-bold text-lg mb-3">
            Langkah Publikasi Gratis (Hosting):
          </h3>
          <ol className="list-decimal list-inside space-y-4">
            <li>
              Karena aplikasi ini menggunakan <b>React.js</b>, Anda perlu
              menyalin kodenya dan meletakkannya di layanan publikasi seperti{" "}
              <b>CodeSandbox</b>.
            </li>
            <li>
              Buka website{" "}
              <a
                href="https://codesandbox.io/"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 font-bold hover:underline"
              >
                CodeSandbox.io
              </a>{" "}
              di tab baru dan buat akun gratis.
            </li>
            <li>
              Pilih menu <b>Create Sandbox</b> dan pilih template <b>React</b>.
            </li>
            <li>
              Salin (Copy) seluruh kode dari panel Editor di sebelah kanan layar
              Anda saat ini.
            </li>
            <li>
              Tempel (Paste) kode tersebut ke dalam file <code>App.js</code>{" "}
              atau <code>App.jsx</code> di CodeSandbox.
            </li>
            <li>
              CodeSandbox akan otomatis membuatkan <b>Link Website Publik</b>{" "}
              untuk Anda (biasanya di panel sebelah kanan). Link itulah yang{" "}
              <b>Aman dan Valid</b> untuk dibagikan ke siswa-siswi Anda via
              WhatsApp!
            </li>
          </ol>
        </div>

        <button
          onClick={() => setView("home")}
          className="w-full py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors"
        >
          Saya Mengerti, Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: TEACHER AUTH (LOGIN / REGISTER)
// ==========================================
function TeacherAuthView({ setView, setTeacherUser, showNotif }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || (!isLogin && !name.trim())) {
      return showNotif("Semua kolom harus diisi!");
    }

    setIsLoading(true);
    const teachersRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "teachers"
    );

    try {
      const snapshot = await getDocs(teachersRef);
      const teachers = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      const existingUser = teachers.find(
        (t) => t.username.toLowerCase() === username.toLowerCase().trim()
      );

      if (isLogin) {
        if (existingUser && existingUser.password === password) {
          setTeacherUser({
            username: existingUser.username,
            name: existingUser.name,
          });
          setView("teacher_menu");
          showNotif(`Selamat datang kembali, ${existingUser.name}!`);
        } else {
          showNotif("Username atau password salah!");
        }
      } else {
        if (existingUser) {
          showNotif("Username sudah digunakan! Pilih username lain.");
        } else {
          const newTeacher = {
            username: username.trim(),
            password: password,
            name: name.trim(),
            createdAt: new Date().toISOString(),
          };
          await addDoc(teachersRef, newTeacher);
          setTeacherUser({
            username: newTeacher.username,
            name: newTeacher.name,
          });
          setView("teacher_menu");
          showNotif("Akun berhasil dibuat!");
        }
      }
    } catch (error) {
      console.error(error);
      showNotif("Terjadi kesalahan jaringan.");
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
      <div className="text-center mb-8">
        <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          {isLogin ? (
            <LogIn className="w-8 h-8 text-indigo-600" />
          ) : (
            <UserPlus className="w-8 h-8 text-indigo-600" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          {isLogin ? "Login Guru" : "Daftar Akun Guru"}
        </h2>
        <p className="text-slate-500 mt-2 text-sm">
          {isLogin
            ? "Masuk untuk mengakses kuis Anda."
            : "Buat akun agar kuis Anda tersimpan aman."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              placeholder="Cth: Budi Santoso"
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            placeholder="Cth: budiguru"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl font-bold text-lg transition-colors"
        >
          {isLoading ? "Memproses..." : isLogin ? "Masuk" : "Daftar"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-indigo-600 font-medium hover:underline"
        >
          {isLogin
            ? "Belum punya akun? Daftar di sini."
            : "Sudah punya akun? Login di sini."}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: TEACHER MENU (DASHBOARD UTAMA GURU)
// ==========================================
function TeacherMenuView({ setView }) {
  return (
    <div className="flex flex-col items-center mt-6 space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">
          Dashboard Guru
        </h2>
        <p className="text-slate-600">
          Pilih menu di bawah ini untuk mengelola kuis Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-4">
        <div
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center cursor-pointer"
          onClick={() => setView("create")}
        >
          <div className="bg-indigo-100 p-4 rounded-full mb-4">
            <PlusCircle className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-xl font-bold mb-2">Buat Kuis Baru</h3>
          <p className="text-slate-500 text-sm mb-4 flex-grow">
            Susun soal baru untuk siswa.
          </p>
        </div>
        <div
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center cursor-pointer"
          onClick={() => setView("bank")}
        >
          <div className="bg-purple-100 p-4 rounded-full mb-4">
            <Library className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold mb-2">Bank Soal</h3>
          <p className="text-slate-500 text-sm mb-4 flex-grow">
            Lihat riwayat dan duplikat soal.
          </p>
        </div>
        <div
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center cursor-pointer"
          onClick={() => setView("dashboard")}
        >
          <div className="bg-emerald-100 p-4 rounded-full mb-4">
            <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
          </div>
          <h3 className="text-xl font-bold mb-2">Hasil & Nilai</h3>
          <p className="text-slate-500 text-sm mb-4 flex-grow">
            Pantau dan unduh nilai siswa.
          </p>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: CREATE QUIZ (GURU)
// ==========================================
function CreateQuizView({ teacherUser, setView, showNotif, initialData }) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [questions, setQuestions] = useState(initialData?.questions || []);
  const [isSaving, setIsSaving] = useState(false);
  const [createdCode, setCreatedCode] = useState(null);

  const addQuestion = (type) => {
    const newQ = {
      id: Date.now().toString(),
      type: type,
      text: "",
      points: 10,
      options:
        type === "multiple_choice"
          ? ["", "", "", ""]
          : type === "true_false"
          ? ["Benar", "Salah"]
          : [],
      correctAnswer: "",
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (id, field, value) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qId, optIndex, value) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === qId) {
          const newOpts = [...q.options];
          newOpts[optIndex] = value;
          return { ...q, options: newOpts };
        }
        return q;
      })
    );
  };

  const removeQuestion = (id) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const saveQuiz = async () => {
    if (!title.trim()) return showNotif("Judul kuis tidak boleh kosong!");
    if (questions.length === 0) return showNotif("Tambahkan minimal 1 soal!");

    // Validasi soal
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) return showNotif(`Teks soal no ${i + 1} kosong!`);
      if (q.type === "multiple_choice") {
        if (q.options.some((o) => !o.trim()))
          return showNotif(`Ada opsi kosong di soal no ${i + 1}!`);
      }
      if (!q.correctAnswer.trim())
        return showNotif(`Pilih/isi kunci jawaban untuk soal no ${i + 1}!`);
    }

    setIsSaving(true);
    try {
      const quizzesRef = collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "quizzes"
      );
      const shortCode = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();

      const newQuiz = {
        title,
        questions,
        teacherId: teacherUser.username,
        code: shortCode,
        createdAt: new Date().toISOString(),
      };

      await addDoc(quizzesRef, newQuiz);
      setCreatedCode(shortCode);
      showNotif("Kuis berhasil disimpan!");
    } catch (err) {
      console.error(err);
      showNotif("Gagal menyimpan kuis.");
    }
    setIsSaving(false);
  };

  if (createdCode) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm text-center border border-slate-200 mt-10">
        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Kuis Berhasil Dibuat!</h2>

        <div className="bg-slate-100 p-6 rounded-xl mb-4 mt-6">
          <p className="text-sm text-slate-500 mb-1 font-semibold uppercase tracking-wider">
            KODE KUIS
          </p>
          <p className="text-5xl font-mono font-bold text-indigo-600 tracking-widest">
            {createdCode}
          </p>
        </div>

        {/* Peringatan agar tidak membagikan link sembarangan */}
        <div className="bg-amber-50 p-5 rounded-xl border border-amber-200 text-left mb-6">
          <p className="text-sm text-amber-800 font-medium">
            ⚠️ <b>Penting:</b> Link web saat ini tidak bisa dibagikan langsung
            karena mode uji coba. Jika dikirim, siswa akan mendapati Kuis Tidak
            Ditemukan.
          </p>
          <button
            onClick={() => setView("guide")}
            className="mt-3 w-full py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold rounded-lg transition-colors"
          >
            Pelajari Cara Membagikan Aplikasi
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setView("home")}
            className="w-full py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Buat Kuis Baru</h2>
        <p className="text-slate-500 mt-1">
          Rancang soal-soal kuis Anda di bawah ini.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Judul Kuis
        </label>
        <input
          type="text"
          placeholder="Cth: Ujian Tengah Semester Matematika"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-lg font-medium"
        />
      </div>

      <div className="space-y-6 mb-8">
        {questions.map((q, index) => (
          <div
            key={q.id}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative"
          >
            <div className="flex justify-between items-start mb-4">
              <h4 className="font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg">
                Soal {index + 1}
              </h4>
              <button
                onClick={() => removeQuestion(q.id)}
                className="text-red-400 hover:text-red-600 p-1"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <textarea
              placeholder="Ketik pertanyaan di sini..."
              value={q.text}
              onChange={(e) => updateQuestion(q.id, "text", e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 mb-4 min-h-[100px] resize-y"
            />

            {/* Multiple Choice Options */}
            {q.type === "multiple_choice" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-600">
                  Pilihan Jawaban & Kunci:
                </p>
                {q.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === opt && opt !== ""}
                      onChange={() =>
                        updateQuestion(q.id, "correctAnswer", opt)
                      }
                      className="w-5 h-5 text-indigo-600"
                    />
                    <input
                      type="text"
                      placeholder={`Opsi ${optIdx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        updateOption(q.id, optIdx, e.target.value);
                        if (q.correctAnswer === q.options[optIdx]) {
                          updateQuestion(q.id, "correctAnswer", e.target.value);
                        }
                      }}
                      className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-indigo-500"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* True/False Options */}
            {q.type === "true_false" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-600">
                  Pilih Kunci Jawaban:
                </p>
                <div className="flex gap-4">
                  <label
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      q.correctAnswer === "Benar"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-bold"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === "Benar"}
                      onChange={() =>
                        updateQuestion(q.id, "correctAnswer", "Benar")
                      }
                      className="hidden"
                    />
                    Benar
                  </label>
                  <label
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      q.correctAnswer === "Salah"
                        ? "border-red-500 bg-red-50 text-red-700 font-bold"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === "Salah"}
                      onChange={() =>
                        updateQuestion(q.id, "correctAnswer", "Salah")
                      }
                      className="hidden"
                    />
                    Salah
                  </label>
                </div>
              </div>
            )}

            {/* Short Answer */}
            {q.type === "short_answer" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-600">
                  Kunci Jawaban Tepat (Tidak sensitif huruf besar/kecil):
                </p>
                <input
                  type="text"
                  placeholder="Ketik kunci jawaban di sini..."
                  value={q.correctAnswer}
                  onChange={(e) =>
                    updateQuestion(q.id, "correctAnswer", e.target.value)
                  }
                  className="w-full px-4 py-2 rounded-lg border border-emerald-300 bg-emerald-50 focus:border-emerald-500"
                />
              </div>
            )}

            <div className="mt-4 flex items-center gap-4 border-t pt-4">
              <label className="text-sm text-slate-500 font-medium flex items-center gap-2">
                Poin/Bobot Soal:
                <input
                  type="number"
                  min="1"
                  value={q.points}
                  onChange={(e) =>
                    updateQuestion(
                      q.id,
                      "points",
                      parseInt(e.target.value) || 0
                    )
                  }
                  className="w-20 px-2 py-1 rounded border border-slate-300"
                />
              </label>
            </div>
          </div>
        ))}

        {/* Add Question Toolbar */}
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex flex-wrap gap-3 justify-center items-center shadow-inner">
          <span className="text-indigo-800 font-medium text-sm w-full text-center md:w-auto md:text-left">
            Tambah Soal:
          </span>
          <button
            onClick={() => addQuestion("multiple_choice")}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-indigo-700 rounded-lg shadow-sm hover:shadow hover:bg-indigo-50 transition-all text-sm font-semibold border border-indigo-200"
          >
            <List className="w-4 h-4" /> Pilihan Ganda
          </button>
          <button
            onClick={() => addQuestion("short_answer")}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-indigo-700 rounded-lg shadow-sm hover:shadow hover:bg-indigo-50 transition-all text-sm font-semibold border border-indigo-200"
          >
            <Type className="w-4 h-4" /> Isian Singkat
          </button>
          <button
            onClick={() => addQuestion("true_false")}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-indigo-700 rounded-lg shadow-sm hover:shadow hover:bg-indigo-50 transition-all text-sm font-semibold border border-indigo-200"
          >
            <ToggleLeft className="w-4 h-4" /> Benar / Salah
          </button>
        </div>
      </div>

      <div className="sticky bottom-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 flex justify-between items-center z-10">
        <p className="text-slate-500 font-medium hidden sm:block">
          Total Soal:{" "}
          <span className="text-slate-900 font-bold">{questions.length}</span>
        </p>
        <button
          onClick={saveQuiz}
          disabled={isSaving}
          className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md transition-all"
        >
          {isSaving ? (
            "Menyimpan..."
          ) : (
            <>
              <Save className="w-5 h-5" /> Simpan & Buat Kuis
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: TAKE QUIZ SETUP (SISWA)
// ==========================================
function TakeQuizSetupView({ user, setView, showNotif }) {
  const [code, setCode] = useState("");
  const [studentName, setStudentName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);

  const startQuiz = async () => {
    const cleanInputCode = code.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    if (!cleanInputCode || !studentName.trim()) {
      return showNotif("Kode kuis dan Nama harus diisi!");
    }

    setIsLoading(true);

    try {
      const quizzesRef = collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "quizzes"
      );
      const snapshot = await getDocs(quizzesRef);
      const allQuizzes = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const foundQuiz = allQuizzes.find((q) => {
        if (!q.code) return false;
        return (
          q.code.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() === cleanInputCode
        );
      });

      if (foundQuiz) {
        setActiveQuiz(foundQuiz);
      } else {
        showNotif(
          `Kuis tidak ditemukan! Jika Anda memakai HP siswa, lihat Panduan Publikasi terlebih dahulu.`
        );
      }
    } catch (error) {
      console.error(error);
      showNotif("Gagal terhubung ke database. Periksa koneksi Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  if (activeQuiz) {
    return (
      <ActiveQuizView
        quiz={activeQuiz}
        studentName={studentName}
        user={user}
        setView={setView}
        showNotif={showNotif}
      />
    );
  }

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
      <div className="text-center mb-8">
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Play className="w-8 h-8 text-blue-600 ml-1" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Mulai Kuis</h2>
        <p className="text-slate-500 text-sm mt-2">
          Masukkan informasi di bawah ini untuk memulai.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Kode Kuis (dari Guru)
          </label>
          <input
            type="text"
            placeholder="Cth: X7Y8Z9"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 font-mono text-lg uppercase tracking-widest text-center"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Nama Lengkap
          </label>
          <input
            type="text"
            placeholder="Masukkan nama Anda"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={startQuiz}
          disabled={isLoading}
          className="w-full py-3.5 mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl font-bold text-lg shadow-md transition-colors"
        >
          {isLoading ? "Memeriksa..." : "Masuk Kuis"}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: ACTIVE QUIZ RUNNING
// ==========================================
function ActiveQuizView({ quiz, studentName, user, setView, showNotif }) {
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnswer = (qId, answerValue) => {
    setAnswers({ ...answers, [qId]: answerValue });
  };

  const submitQuiz = async () => {
    if (Object.keys(answers).length < quiz.questions.length) {
      showNotif("Anda belum menjawab semua pertanyaan.");
    }
    setIsSubmitting(true);

    let totalScore = 0;
    let maxScore = 0;
    const gradedAnswers = [];

    quiz.questions.forEach((q) => {
      maxScore += q.points || 10;
      const studentAns = answers[q.id] || "";
      let isCorrect = false;

      if (q.type === "short_answer") {
        isCorrect =
          studentAns.trim().toLowerCase() ===
          q.correctAnswer.trim().toLowerCase();
      } else {
        isCorrect = studentAns === q.correctAnswer;
      }

      if (isCorrect) {
        totalScore += q.points || 10;
      }

      gradedAnswers.push({
        questionId: q.id,
        questionText: q.text,
        studentAnswer: studentAns,
        correctAnswer: q.correctAnswer,
        isCorrect: isCorrect,
        pointsAwarded: isCorrect ? q.points || 10 : 0,
      });
    });

    const finalScore = Math.round((totalScore / maxScore) * 100);

    const resultData = {
      quizId: quiz.id,
      quizCode: quiz.code,
      studentName,
      studentId: user.uid,
      score: finalScore,
      rawScore: totalScore,
      maxScore: maxScore,
      answers: gradedAnswers,
      timestamp: new Date().toISOString(),
    };

    try {
      const resultsRef = collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "results"
      );
      await addDoc(resultsRef, resultData);
      setResult(resultData);
    } catch (err) {
      console.error(err);
      showNotif("Gagal mengirim jawaban. Coba lagi.");
    }
    setIsSubmitting(false);
  };

  if (result) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm text-center border border-slate-200 mt-10">
        <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-blue-600" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Kuis Selesai!</h2>
        <p className="text-slate-600 mb-6">
          Kerja bagus, {studentName}. Jawaban Anda telah dikirim ke guru.
        </p>

        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl mb-8 shadow-inner">
          <p className="text-sm text-slate-500 mb-1 font-semibold uppercase tracking-wider">
            Nilai Anda
          </p>
          <p className="text-6xl font-bold text-slate-900">{result.score}</p>
          <p className="text-sm text-slate-500 mt-2">
            ({result.rawScore} dari {result.maxScore} poin)
          </p>
        </div>

        <button
          onClick={() => setView("home")}
          className="w-full py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 flex justify-between items-center sticky top-20 z-10">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{quiz.title}</h2>
          <p className="text-slate-500 text-sm">Siswa: {studentName}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider">
            Progress
          </p>
          <p className="font-bold text-indigo-600">
            {Object.keys(answers).length} / {quiz.questions.length}
          </p>
        </div>
      </div>

      <div className="space-y-6 mb-8">
        {quiz.questions.map((q, index) => (
          <div
            key={q.id}
            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200"
          >
            <div className="flex gap-4">
              <div className="flex-shrink-0 bg-blue-100 text-blue-800 font-bold w-10 h-10 rounded-full flex items-center justify-center">
                {index + 1}
              </div>
              <div className="flex-grow">
                <p className="text-lg font-medium text-slate-800 mb-6 whitespace-pre-wrap">
                  {q.text}
                </p>

                {(q.type === "multiple_choice" || q.type === "true_false") && (
                  <div className="space-y-3">
                    {q.options
                      .filter((opt) => opt.trim() !== "")
                      .map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className={`block w-full p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            answers[q.id] === opt
                              ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200 ring-offset-1"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                answers[q.id] === opt
                                  ? "border-blue-500"
                                  : "border-slate-300"
                              }`}
                            >
                              {answers[q.id] === opt && (
                                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                              )}
                            </div>
                            <span className="font-medium text-slate-700">
                              {opt}
                            </span>
                          </div>
                        </label>
                      ))}
                  </div>
                )}

                {q.type === "short_answer" && (
                  <div>
                    <input
                      type="text"
                      placeholder="Ketik jawaban Anda di sini..."
                      value={answers[q.id] || ""}
                      onChange={(e) => handleAnswer(q.id, e.target.value)}
                      className="w-full px-5 py-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-0 text-lg transition-colors"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={submitQuiz}
          disabled={isSubmitting}
          className="px-10 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-600/20 transition-all flex items-center gap-2"
        >
          {isSubmitting ? (
            "Mengirim..."
          ) : (
            <>
              <CheckCircle className="w-6 h-6" /> Kumpulkan Jawaban
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VIEW: DASHBOARD GURU
// ==========================================
function DashboardView({ teacherUser, setView, showNotif }) {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!teacherUser) return;
    setIsLoading(true);
    const quizzesRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "quizzes"
    );
    const unsubscribe = onSnapshot(
      quizzesRef,
      (snapshot) => {
        const allQuizzes = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const myQuizzes = allQuizzes.filter(
          (q) => q.teacherId === teacherUser.username
        );
        setQuizzes(myQuizzes);
        setIsLoading(false);
      },
      (error) => {
        console.error(error);
        showNotif("Gagal memuat daftar kuis.");
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [teacherUser]);

  useEffect(() => {
    if (!selectedQuiz) return;
    const resultsRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "results"
    );
    const unsubscribe = onSnapshot(
      resultsRef,
      (snapshot) => {
        const allResults = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const quizResults = allResults.filter(
          (r) => r.quizId === selectedQuiz.id
        );
        quizResults.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );
        setResults(quizResults);
      },
      (error) => {
        console.error(error);
        showNotif("Gagal memuat nilai siswa.");
      }
    );
    return () => unsubscribe();
  }, [selectedQuiz]);

  const generateCSV = () => {
    if (!selectedQuiz || results.length === 0)
      return showNotif("Belum ada data untuk diunduh.");
    let csvContent = "Waktu,Nama Siswa,Skor Akhir (100),Total Poin\n";
    results.forEach((r) => {
      const date = new Date(r.timestamp).toLocaleString("id-ID");
      const name = `"${r.studentName.replace(/"/g, '""')}"`;
      const row = `${date},${name},${r.score},${r.rawScore}`;
      csvContent += row + "\n";
    });
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Nilai_Kuis_${selectedQuiz.code}_${new Date().getTime()}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="text-center py-20 text-slate-500">
        Memuat dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <List className="w-5 h-5" /> Kuis Saya
        </h3>

        {quizzes.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-slate-500">
            Belum ada kuis yang dibuat.
            <button
              onClick={() => setView("create")}
              className="mt-3 block w-full py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-semibold hover:bg-indigo-100"
            >
              Buat Kuis Pertama
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-[600px]">
            <div className="overflow-y-auto p-2">
              {quizzes.map((q) => (
                <button
                  key={q.id}
                  onClick={() => setSelectedQuiz(q)}
                  className={`w-full text-left p-4 rounded-xl mb-2 transition-all ${
                    selectedQuiz?.id === q.id
                      ? "bg-emerald-50 border-emerald-200 border shadow-sm"
                      : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-slate-800 truncate pr-2">
                      {q.title}
                    </h4>
                    <span className="text-xs font-mono font-bold bg-slate-200 px-2 py-1 rounded text-slate-700">
                      {q.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {q.questions.length} Soal • Dibuat{" "}
                    {new Date(q.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full md:w-2/3">
        {!selectedQuiz ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center h-full flex flex-col items-center justify-center">
            <Users className="w-16 h-16 text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">
              Pilih Kuis
            </h3>
            <p className="text-slate-500">
              Pilih salah satu kuis di daftar samping untuk melihat nilai dan
              jawaban siswa.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[600px]">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedQuiz.title}
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Kode Berbagi:{" "}
                  <span className="font-mono font-bold text-slate-700">
                    {selectedQuiz.code}
                  </span>
                </p>
              </div>
              <button
                onClick={generateCSV}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium shadow-sm transition-colors w-full sm:w-auto justify-center"
              >
                <FileSpreadsheet className="w-4 h-4" /> Unduh CSV
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-white p-0">
              {results.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <p>Belum ada siswa yang mengerjakan kuis ini.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100 sticky top-0 z-10">
                    <tr>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600 border-b border-slate-200">
                        Nama Siswa
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600 border-b border-slate-200">
                        Waktu
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600 border-b border-slate-200 text-right">
                        Skor (0-100)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, idx) => (
                      <tr
                        key={r.id}
                        className="hover:bg-slate-50 border-b border-slate-100 last:border-0"
                      >
                        <td className="px-6 py-4 font-medium text-slate-800">
                          {r.studentName}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(r.timestamp).toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                              r.score >= 70
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {r.score}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// VIEW: BANK SOAL / RIWAYAT KUIS (GURU)
// ==========================================
function BankSoalView({ teacherUser, setView, showNotif, setEditQuizData }) {
  const [quizzes, setQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!teacherUser) return;
    setIsLoading(true);
    const quizzesRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "quizzes"
    );

    const unsubscribe = onSnapshot(
      quizzesRef,
      (snapshot) => {
        const allQuizzes = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const myQuizzes = allQuizzes.filter(
          (q) => q.teacherId === teacherUser.username
        );
        myQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setQuizzes(myQuizzes);
        setIsLoading(false);
      },
      (error) => {
        console.error(error);
        showNotif("Gagal memuat bank soal.");
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [teacherUser]);

  const handleDelete = async (quizId) => {
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "quizzes", quizId)
      );
      showNotif("Kuis berhasil dihapus dari riwayat.");
    } catch (error) {
      console.error(error);
      showNotif("Gagal menghapus kuis.");
    }
  };

  const handleDuplicate = (quiz) => {
    setEditQuizData({
      title: quiz.title + " (Salinan)",
      questions: quiz.questions.map((q) => ({
        ...q,
        id: Date.now().toString() + Math.random(),
      })),
    });
    setView("create");
  };

  if (isLoading) {
    return (
      <div className="text-center py-20 text-slate-500">
        Memuat bank soal...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Library className="w-8 h-8 text-purple-600" /> Bank Soal & Riwayat
        </h2>
        <p className="text-slate-500 mt-2">
          Kelola kuis yang pernah Anda buat. Anda dapat menduplikat soal lama
          untuk kuis baru.
        </p>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center shadow-sm">
          <Library className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-700 mb-2">
            Belum ada soal
          </h3>
          <p className="text-slate-500 mb-6">
            Anda belum pernah membuat kuis. Buat kuis pertama Anda sekarang.
          </p>
          <button
            onClick={() => setView("create")}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors"
          >
            Buat Kuis Baru
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3
                    className="text-xl font-bold text-slate-800 line-clamp-1"
                    title={quiz.title}
                  >
                    {quiz.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Dibuat:{" "}
                    {new Date(quiz.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
                <span className="bg-slate-100 text-slate-700 font-mono text-sm px-2 py-1 rounded font-bold border border-slate-200">
                  {quiz.code}
                </span>
              </div>
              <div className="mb-6 flex-grow">
                <p className="text-slate-600 text-sm">
                  <span className="font-bold text-slate-800">
                    {quiz.questions.length}
                  </span>{" "}
                  Total Soal
                </p>
              </div>
              <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-100">
                <button
                  onClick={() => handleDuplicate(quiz)}
                  className="flex-1 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-semibold transition-colors"
                >
                  Duplikat Soal
                </button>
                <button
                  onClick={() => handleDelete(quiz.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Hapus Kuis"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
