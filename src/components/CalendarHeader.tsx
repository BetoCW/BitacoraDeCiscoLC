import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Settings, Sun, Moon, RefreshCw } from 'lucide-react';

interface CalendarHeaderProps {
    currentMonth: Date;
    onPrevMonth: () => void;
    onNextMonth: () => void;
    onToday: () => void;
    onNewBooking: () => void;
    onOpenAdmin: () => void;
    isDark: boolean;
    onToggleTheme: () => void;
}

export default function CalendarHeader({
    currentMonth, onPrevMonth, onNextMonth, onToday,
    onNewBooking, onOpenAdmin, isDark, onToggleTheme
}: CalendarHeaderProps) {
    const [actualizando, setActualizando] = useState(false);

    const handleActualizar = async () => {
        setActualizando(true);
        try {
            const r = await fetch('/api/actualizar', { method: 'POST' }).then(res => res.json());
            if (!r.ok) {
                window.alert(`No se pudo actualizar:\n\n${r.salida}`);
            } else if (!r.actualizado) {
                window.alert('Ya tienes la versión más reciente.');
            } else {
                window.alert(r.dependencias
                    ? 'Actualizado. Cambiaron las dependencias: cierra la aplicación y ábrela de nuevo (npm install).'
                    : 'Actualizado. La página se recargará.');
                window.location.reload();
            }
        } catch {
            window.alert('No se pudo contactar al servidor local para actualizar.');
        } finally {
            setActualizando(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
                <div className="flex items-center">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 capitalize w-40 text-left">
                        {format(currentMonth, 'MMMM yyyy', { locale: es })}
                    </h2>
                    <div className="flex items-center border rounded-md dark:border-gray-700">
                        <button onClick={onPrevMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-md"><ChevronLeft size={20} className="dark:text-gray-300" /></button>
                        <button onClick={onToday} className="p-2 px-4 border-l border-r text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 dark:border-gray-700 dark:text-gray-300">Hoy</button>
                        <button onClick={onNextMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-md"><ChevronRight size={20} className="dark:text-gray-300" /></button>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-3">
                {/* Dark / Light mode toggle */}
                <button
                    onClick={onToggleTheme}
                    title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors shadow"
                >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button
                    onClick={handleActualizar}
                    disabled={actualizando}
                    title="Descargar la versión más reciente desde GitHub"
                    className="flex items-center gap-2 bg-emerald-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-emerald-700 transition-colors shadow disabled:opacity-60"
                >
                    <RefreshCw size={18} className={actualizando ? 'animate-spin' : ''} />
                    <span className="hidden sm:inline">{actualizando ? 'Actualizando…' : 'Actualizar'}</span>
                </button>
                <button onClick={onOpenAdmin} className="flex items-center gap-2 bg-gray-700 text-white font-semibold px-4 py-2 rounded-md hover:bg-gray-800 transition-colors shadow">
                    <Settings size={18} />
                    <span className="hidden sm:inline">Administración</span>
                </button>
                <button onClick={onNewBooking} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow">
                    <Plus size={18} />
                    <span className="hidden sm:inline">Reservar</span>
                </button>
            </div>
        </div>
    );
}
