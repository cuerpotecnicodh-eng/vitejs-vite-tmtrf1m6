import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  onSnapshot, 
  orderBy, 
  serverTimestamp,
  where,
  doc,
  updateDoc,
  setDoc,     
  getDocs,    
  writeBatch  
} from 'firebase/firestore';
import { 
  Activity, 
  Brain, 
  Shield, 
  Users, 
  Calendar, 
  ChevronRight, 
  LogOut, 
  TrendingUp,
  CheckCircle2,
  Lock,
  Filter,
  RefreshCw,
  Trash2,
  Settings,
  AlertTriangle,
  BarChart3,
  User
} from 'lucide-react';

// --- CONFIGURACIÓN DE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyCvxwN6rLuw5WNM1lRG6kUotWJpPnB3mDA",
  authDomain: "futbolmonitor-53dba.firebaseapp.com",
  projectId: "futbolmonitor-53dba",
  storageBucket: "futbolmonitor-53dba.firebasestorage.app",
  messagingSenderId: "534407465010",
  appId: "1:534407465010:web:71513857362ecee0b7142b",
  measurementId: "G-BE4JNFK7PJ"
};

// Inicialización
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const COLLECTION_NAME = 'registros_futbol'; 
const PLAYERS_COLLECTION = 'plantel_jugadores'; 
const STAFF_PIN = "1010"; 

// --- Utilidades ---
const getRatingColor = (value) => {
  if (value <= 4) return 'bg-red-500 text-white';
  if (value <= 7) return 'bg-yellow-500 text-black';
  return 'bg-green-500 text-white';
};

const getRatingLabel = (value) => {
  if (value <= 3) return 'Malo / Bajo';
  if (value <= 6) return 'Regular';
  if (value <= 8) return 'Bueno';
  return 'Excelente';
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
};

// --- Componentes ---

const LoginScreen = ({ onLogin, isAuthReady }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('player'); 
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [savedPlayers, setSavedPlayers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, PLAYERS_COLLECTION), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const players = snapshot.docs.map(doc => doc.data().name);
      setSavedPlayers(players);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Por favor ingresa tu nombre.');
      return;
    }

    if (role === 'staff' && pin !== STAFF_PIN) {
      setError('Código de acceso incorrecto.');
      return;
    }

    if (role === 'player') {
      const normalizedName = name.trim();
      try {
        await setDoc(doc(db, PLAYERS_COLLECTION, normalizedName), { 
          name: normalizedName,
          lastLogin: serverTimestamp()
        });
      } catch (err) {
        console.error("Error guardando nombre de jugador:", err);
      }
    }

    onLogin({ name, role });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        <div className="text-center mb-8">
          <div className="bg-emerald-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
            <Activity size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Cuerpo Técnico DH</h1>
          <p className="text-slate-400">Control de cargas y bienestar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-slate-300 mb-2 text-sm font-medium">Nombre Completo</label>
            <div className="relative">
              <input
                type="text"
                required
                list="players-list" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-4 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder="Escribe o selecciona..."
                autoComplete="off"
              />
              <datalist id="players-list">
                {savedPlayers.map((player) => (
                  <option key={player} value={player} />
                ))}
              </datalist>
            </div>
             <p className="text-xs text-slate-500 mt-2">
              * Tu nombre se guardará automáticamente en la lista.
            </p>
          </div>

          <div>
            <label className="block text-slate-300 mb-2 text-sm font-medium">Rol</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => { setRole('player'); setError(''); }}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  role === 'player' 
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                    : 'border-slate-600 bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Users size={24} />
                <span className="font-bold">Jugador</span>
              </button>
              <button
                type="button"
                onClick={() => { setRole('staff'); setError(''); }}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  role === 'staff' 
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                    : 'border-slate-600 bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Activity size={24} />
                <span className="font-bold">Cuerpo Técnico</span>
              </button>
            </div>
          </div>

          {role === 'staff' && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="block text-blue-300 mb-2 text-sm font-medium flex items-center gap-2">
                <Lock size={14} />
                Código de Acceso (Staff)
              </label>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength="4"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full p-4 bg-slate-900 text-white text-center tracking-widest font-mono text-xl rounded-xl border border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                placeholder="PIN"
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!isAuthReady}
            className={`w-full py-4 font-bold rounded-xl shadow-lg active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed ${
              role === 'staff' 
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-blue-500/20'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/20'
            }`}
          >
            {isAuthReady ? (role === 'staff' ? 'Ver Reportes' : 'Ingresar') : 'Conectando...'}
          </button>
        </form>
      </div>
    </div>
  );
};

const PlayerDashboard = ({ user, onLogout }) => {
  const [step, setStep] = useState(1); 
  const [sessionType, setSessionType] = useState('pre'); 
  const [ratings, setRatings] = useState({ mental: 5, physical: 5, tactical: 5 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [todayRecords, setTodayRecords] = useState({ pre: null, post: null }); 

  useEffect(() => {
    if (!user || !user.uid) return;
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('dateString', '==', todayStr)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = { pre: null, post: null };
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.userName === user.name) {
          if (data.type === 'pre') records.pre = doc.id;
          if (data.type === 'post') records.post = doc.id;
        }
      });
      setTodayRecords(records);
    });

    return () => unsubscribe();
  }, [user]);

  const handleRatingChange = (key, value) => {
    setRatings(prev => ({ ...prev, [key]: parseInt(value) }));
  };

  const handleSessionSelect = (type) => {
    setSessionType(type);
    setStep(2);
    setRatings({ mental: 5, physical: 5, tactical: 5 });
  };

  const submitData = async () => {
    if (!user || !user.uid) return;
    
    setIsSubmitting(true);
    const existingDocId = todayRecords[sessionType];
    const dataPayload = {
        ...ratings,
        userId: user.uid, 
        userName: user.name, 
        role: 'player',
        type: sessionType,
        timestamp: serverTimestamp(),
        dateString: new Date().toISOString().split('T')[0]
    };

    try {
      if (existingDocId) {
        await updateDoc(doc(db, COLLECTION_NAME, existingDocId), dataPayload);
      } else {
        await addDoc(collection(db, COLLECTION_NAME), dataPayload);
      }
      setStep(3);
    } catch (error) {
      console.error("Error saving:", error);
      alert("Error al guardar datos. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const RatingSlider = ({ label, icon: Icon, value, fieldKey }) => (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 mb-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-700 rounded-lg text-emerald-400">
            <Icon size={24} />
          </div>
          <span className="text-lg font-bold text-white">{label}</span>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-bold ${getRatingColor(value)}`}>
          {value}/10
        </div>
      </div>
      
      <input
        type="range"
        min="1"
        max="10"
        step="1"
        value={value}
        onChange={(e) => handleRatingChange(fieldKey, e.target.value)}
        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
      />
      <div className="flex justify-between mt-2 text-xs text-slate-400 font-medium">
        <span>Pésimo</span>
        <span className="text-emerald-500 font-bold">{getRatingLabel(value)}</span>
        <span>Excelente</span>
      </div>
    </div>
  );

  if (step === 3) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center">
        <div className="max-w-sm w-full">
          <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            {todayRecords[sessionType] ? '¡Actualizado!' : '¡Listo!'}
          </h2>
          <p className="text-slate-400 mb-8">
            Tus datos han sido {todayRecords[sessionType] ? 'corregidos' : 'registrados'} correctamente.
          </p>
          <button 
            onClick={() => { setStep(1); setRatings({mental:5, physical:5, tactical:5}); }}
            className="w-full py-4 bg-slate-800 text-white font-bold rounded-xl border border-slate-700 hover:bg-slate-700 transition-all"
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      {/* Header */}
      <div className="bg-slate-800 p-6 sticky top-0 z-10 border-b border-slate-700 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Hola, {user.name}</h2>
            <p className="text-slate-400 text-sm">Monitor de Rendimiento</p>
          </div>
          <button onClick={onLogout} className="p-2 bg-slate-700 rounded-lg text-slate-300 hover:text-white">
            <LogOut size={20} />
          </button>
        </div>
      </div>

      <div className="p-6 max-w-md mx-auto space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-center mb-4">¿En qué momento te encuentras?</p>
            
            <button 
              onClick={() => handleSessionSelect('pre')}
              className={`w-full p-6 rounded-2xl text-white shadow-lg active:scale-95 transition-all flex items-center justify-between group relative overflow-hidden ${
                todayRecords.pre 
                 ? 'bg-slate-800 border-2 border-emerald-500' 
                 : 'bg-gradient-to-br from-blue-600 to-blue-800'
              }`}
            >
              <div className="flex items-center gap-4 relative z-10">
                <div className={`p-3 rounded-xl ${todayRecords.pre ? 'bg-emerald-500 text-white' : 'bg-white/20'}`}>
                   {todayRecords.pre ? <CheckCircle2 size={24} /> : <Calendar size={24} />}
                </div>
                <div className="text-left">
                  <h3 className={`text-xl font-bold ${todayRecords.pre ? 'text-emerald-400' : 'text-white'}`}>
                    Pre-Entreno
                  </h3>
                  <p className={`${todayRecords.pre ? 'text-slate-400' : 'text-blue-200'} text-sm`}>
                    {todayRecords.pre ? 'Completado (Toca para editar)' : 'Estado inicial'}
                  </p>
                </div>
              </div>
              <ChevronRight className={`transition-all ${todayRecords.pre ? 'text-emerald-500' : 'opacity-50 group-hover:opacity-100 group-hover:translate-x-1'}`} />
            </button>

            <button 
              onClick={() => handleSessionSelect('post')}
              className={`w-full p-6 rounded-2xl text-white shadow-lg active:scale-95 transition-all flex items-center justify-between group relative overflow-hidden ${
                todayRecords.post
                 ? 'bg-slate-800 border-2 border-emerald-500' 
                 : 'bg-gradient-to-br from-emerald-600 to-emerald-800'
              }`}
            >
               <div className="flex items-center gap-4 relative z-10">
                <div className={`p-3 rounded-xl ${todayRecords.post ? 'bg-emerald-500 text-white' : 'bg-white/20'}`}>
                  {todayRecords.post ? <CheckCircle2 size={24} /> : <Activity size={24} />}
                </div>
                <div className="text-left">
                  <h3 className={`text-xl font-bold ${todayRecords.post ? 'text-emerald-400' : 'text-white'}`}>
                    Post-Entreno
                  </h3>
                  <p className={`${todayRecords.post ? 'text-slate-400' : 'text-emerald-200'} text-sm`}>
                    {todayRecords.post ? 'Completado (Toca para editar)' : 'Fatiga y percepción'}
                  </p>
                </div>
              </div>
              <ChevronRight className={`transition-all ${todayRecords.post ? 'text-emerald-500' : 'opacity-50 group-hover:opacity-100 group-hover:translate-x-1'}`} />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-2 mb-6 text-slate-400 cursor-pointer" onClick={() => setStep(1)}>
                <ChevronRight className="rotate-180" size={20} />
                <span>Volver</span>
             </div>
             
             <div className="mb-6">
               <h3 className="text-2xl font-bold text-white">
                 {todayRecords[sessionType] ? 'Editar Valoración' : `Valoración ${sessionType === 'pre' ? 'Inicial' : 'Final'}`}
               </h3>
               {todayRecords[sessionType] && (
                 <div className="flex items-center gap-2 text-yellow-400 text-sm mt-2 bg-yellow-400/10 p-2 rounded-lg inline-flex">
                   <RefreshCw size={14} />
                   <span>Ya enviaste datos hoy. Se sobrescribirán los anteriores.</span>
                 </div>
               )}
             </div>

             <RatingSlider label="Estado Mental" icon={Brain} value={ratings.mental} fieldKey="mental" />
             <RatingSlider label="Estado Físico" icon={Activity} value={ratings.physical} fieldKey="physical" />
             <RatingSlider label="Entendimiento Táctico" icon={Shield} value={ratings.tactical} fieldKey="tactical" />

             <button
              onClick={submitData}
              disabled={isSubmitting}
              className={`w-full mt-6 py-4 font-bold rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                todayRecords[sessionType] 
                  ? 'bg-yellow-500 hover:bg-yellow-600 text-black shadow-yellow-500/20' 
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
              }`}
             >
               {isSubmitting ? 'Procesando...' : (todayRecords[sessionType] ? 'Actualizar Reporte' : 'Enviar Reporte')}
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. StaffDashboard con Reportes Acumulados
const StaffDashboard = ({ user, onLogout }) => {
  const [checkins, setCheckins] = useState([]);
  const [filter, setFilter] = useState('today'); 
  const [typeFilter, setTypeFilter] = useState('all'); 
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  // Nuevos estados para reporte individual
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [allPlayers, setAllPlayers] = useState([]);

  // Cargar lista de jugadores para el filtro
  useEffect(() => {
    const q = query(collection(db, PLAYERS_COLLECTION), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const players = snapshot.docs.map(doc => doc.data().name);
      setAllPlayers(players);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !user.uid) return;

    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateObj: doc.data().timestamp ? doc.data().timestamp.toDate() : new Date()
      }));
      setCheckins(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching data:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Lógica de filtrado mejorada
  const filteredData = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    let data = checkins;
    
    // 1. Filtro principal (Hoy, Semana, o Jugador Acumulado)
    if (filter === 'today') {
      data = data.filter(c => c.dateString === todayStr);
    } else if (filter === 'week') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      data = data.filter(c => c.dateObj >= sevenDaysAgo);
    } else if (filter === 'player' && selectedPlayer) {
      // Si es filtro por jugador, mostramos TODO su historial
      data = data.filter(c => c.userName === selectedPlayer);
    }

    // 2. Filtro por tipo de sesión (Pre/Post/Todo)
    if (typeFilter !== 'all') {
      data = data.filter(c => c.type === typeFilter);
    }

    return data;
  }, [checkins, filter, typeFilter, selectedPlayer]);

  const stats = useMemo(() => {
    if (filteredData.length === 0) return { mental: 0, physical: 0, tactical: 0, count: 0 };
    
    const sum = filteredData.reduce((acc, curr) => ({
      mental: acc.mental + curr.mental,
      physical: acc.physical + curr.physical,
      tactical: acc.tactical + curr.tactical
    }), { mental: 0, physical: 0, tactical: 0 });

    return {
      mental: (sum.mental / filteredData.length).toFixed(1),
      physical: (sum.physical / filteredData.length).toFixed(1),
      tactical: (sum.tactical / filteredData.length).toFixed(1),
      count: filteredData.length
    };
  }, [filteredData]);

  // ... Funciones de borrado ...
  const handleResetSeason = async () => {
    if (!window.confirm("⚠️ PELIGRO: ¿Borrar TODOS los reportes?")) return;
    setDeleting(true);
    try {
      const q = query(collection(db, COLLECTION_NAME));
      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
      alert("Registros borrados.");
      setShowSettings(false);
    } catch (error) { alert("Error borrando."); } finally { setDeleting(false); }
  };

  const handleResetSquad = async () => {
    if (!window.confirm("⚠️ ¿Borrar la LISTA DE JUGADORES?")) return;
    setDeleting(true);
    try {
      const q = query(collection(db, PLAYERS_COLLECTION));
      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
      alert("Plantel borrado.");
      setShowSettings(false);
    } catch (error) { alert("Error borrando plantel."); } finally { setDeleting(false); }
  };

  const StatCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg bg-opacity-20 ${colorClass}`}>
        <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white relative">
      {/* Modal Configuración */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
           <div className="bg-slate-800 p-6 rounded-2xl max-w-sm w-full border border-slate-600 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="text-slate-400" /> Configuración
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-red-900/20 border border-red-900/50 rounded-xl">
                <p className="text-red-200 text-sm mb-3 flex items-start gap-2"><AlertTriangle size={16}/> Zona de Peligro</p>
                <button onClick={handleResetSeason} disabled={deleting} className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-sm mb-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
                  <Trash2 size={16} /> {deleting ? 'Borrando...' : 'Borrar Reportes (Reset)'}
                </button>
                <button onClick={handleResetSquad} disabled={deleting} className="w-full py-3 px-4 bg-transparent border border-red-500 text-red-400 hover:bg-red-900/30 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
                  <Users size={16} /> {deleting ? 'Borrando...' : 'Borrar Lista Plantel'}
                </button>
              </div>
            </div>
            <button onClick={() => setShowSettings(false)} className="w-full mt-4 py-3 text-slate-400 hover:text-white font-medium text-sm">Cancelar</button>
          </div>
        </div>
      )}

      {/* Navbar */}
      <div className="bg-slate-800 border-b border-slate-700 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg"><Activity size={20} /></div>
              <h1 className="font-bold text-lg hidden sm:block">Cuerpo Técnico DH</h1>
              <h1 className="font-bold text-lg sm:hidden">CT DH</h1>
            </div>
            <div className="flex items-center gap-2 md:hidden">
               <button onClick={() => setShowSettings(true)} className="p-2 bg-slate-700 text-slate-400 rounded-lg"><Settings size={20} /></button>
               <button onClick={onLogout} className="text-slate-400 ml-2"><LogOut size={20} /></button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
             <button onClick={() => setShowSettings(true)} className="hidden md:block p-2 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors"><Settings size={20} /></button>

            <div className="flex bg-slate-700 rounded-lg p-1 shrink-0">
              <button onClick={() => {setFilter('today'); setSelectedPlayer('');}} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'today' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>Hoy</button>
              <button onClick={() => {setFilter('week'); setSelectedPlayer('');}} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'week' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>Semana</button>
              <button onClick={() => setFilter('player')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${filter === 'player' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>
                <BarChart3 size={14} /> Individual
              </button>
            </div>

            <button onClick={onLogout} className="hidden md:block text-slate-400 hover:text-white ml-2"><LogOut size={20} /></button>
          </div>
        </div>

        {/* Selector de Jugador */}
        {filter === 'player' && (
          <div className="max-w-6xl mx-auto px-4 pb-4 animate-in slide-in-from-top-2">
            <div className="bg-slate-700/50 p-2 rounded-xl border border-slate-600 flex items-center gap-2">
              <User size={20} className="text-emerald-400 ml-2" />
              <select 
                value={selectedPlayer}
                onChange={(e) => setSelectedPlayer(e.target.value)}
                className="bg-transparent text-white w-full outline-none text-sm font-medium"
              >
                <option value="" className="bg-slate-800 text-slate-400">Selecciona un jugador para ver su histórico...</option>
                {allPlayers.map(p => (
                  <option key={p} value={p} className="bg-slate-800">{p}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Encabezado de Sección */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h2 className="text-2xl font-bold mb-1">
              {filter === 'today' ? 'Reporte Diario' : 
               filter === 'week' ? 'Últimos 7 Días' : 
               selectedPlayer ? `Historial de ${selectedPlayer}` : 'Seleccione Jugador'}
            </h2>
            <p className="text-slate-400 text-sm">
              {filter === 'player' && selectedPlayer 
                ? 'Promedio acumulado histórico' 
                : formatDate(new Date())}
            </p>
          </div>

          {/* Filtro Pre/Post */}
          <div className="bg-slate-800 p-1 rounded-lg inline-flex self-start md:self-auto border border-slate-700">
            {[{ id: 'all', label: 'Todos' }, { id: 'pre', label: 'Pre' }, { id: 'post', label: 'Post' }].map(t => (
              <button key={t.id} onClick={() => setTypeFilter(t.id)} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${typeFilter === t.id ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs Dinámicos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Promedio Mental" value={stats.mental} icon={Brain} colorClass={parseFloat(stats.mental) < 5 ? "bg-red-500 text-red-500" : "bg-purple-500 text-purple-500"} />
          <StatCard title="Promedio Físico" value={stats.physical} icon={Activity} colorClass={parseFloat(stats.physical) < 5 ? "bg-red-500 text-red-500" : "bg-orange-500 text-orange-500"} />
          <StatCard title="Promedio Táctico" value={stats.tactical} icon={Shield} colorClass="bg-blue-500 text-blue-500" />
        </div>

        {/* Lista de Datos */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
            <h3 className="font-bold flex items-center gap-2">
              <Users size={18} className="text-slate-400" />
              Detalle {filter === 'player' ? 'Histórico' : 'Individual'}
            </h3>
            <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">{stats.count} Reg.</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-700/50 text-slate-400 uppercase font-bold text-xs">
                <tr>
                  {filter !== 'player' && <th className="px-4 py-3">Jugador</th>}
                  {filter === 'player' && <th className="px-4 py-3">Fecha</th>}
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3 text-center">Men</th>
                  <th className="px-4 py-3 text-center">Fís</th>
                  <th className="px-4 py-3 text-center">Tac</th>
                  <th className="px-4 py-3 text-right">Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                      {filter === 'player' && !selectedPlayer 
                        ? 'Selecciona un jugador arriba para ver sus datos.' 
                        : 'No hay registros para mostrar con estos filtros.'}
                    </td>
                  </tr>
                ) : (
                  filteredData.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-700/30 transition-colors">
                      {filter !== 'player' && <td className="px-4 py-3 font-medium text-white">{entry.userName}</td>}
                      {filter === 'player' && <td className="px-4 py-3 text-slate-300">{formatDate(entry.dateObj)}</td>}
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${entry.type === 'pre' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                          {entry.type === 'pre' ? 'PRE' : 'POST'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center"><div className={`inline-flex w-8 h-8 items-center justify-center rounded-full font-bold ${getRatingColor(entry.mental)}`}>{entry.mental}</div></td>
                      <td className="px-4 py-3 text-center"><div className={`inline-flex w-8 h-8 items-center justify-center rounded-full font-bold ${getRatingColor(entry.physical)}`}>{entry.physical}</div></td>
                      <td className="px-4 py-3 text-center"><div className={`inline-flex w-8 h-8 items-center justify-center rounded-full font-bold ${getRatingColor(entry.tactical)}`}>{entry.tactical}</div></td>
                      <td className="px-4 py-3 text-right text-slate-400">{entry.dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- App ---
export default function App() {
  const [user, setUser] = useState(null);
  const [fbUser, setFbUser] = useState(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
       await signInAnonymously(auth);
    };
    initAuth();

    const authUnsub = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setLoading(false);
    });

    return () => { authUnsub(); };
  }, []);

  const handleLogin = ({ name, role }) => {
    if (!fbUser) return;
    const userData = { name, role, uid: fbUser.uid };
    setUser(userData);
    localStorage.setItem('soccerAppUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('soccerAppUser');
  };

  useEffect(() => {
    const saved = localStorage.getItem('soccerAppUser');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-emerald-500">Cargando...</div>;

  if (!user) {
    return <LoginScreen onLogin={handleLogin} isAuthReady={!!fbUser} />;
  }

  return user.role === 'staff' ? (
    <StaffDashboard user={user} onLogout={handleLogout} />
  ) : (
    <PlayerDashboard user={user} onLogout={handleLogout} />
  );
}