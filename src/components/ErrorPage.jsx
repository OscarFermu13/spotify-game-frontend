export default function ErrorPage({ status, title, message, onRetry }) {
    const config = {
        404: { emoji: '🔍', defaultTitle: 'Página no encontrada', defaultMessage: 'La página que buscas no existe o fue movida.' },
    };
    const c = config[status] || {};
    const emoji = c.emoji || '🔇';
    const resolvedTitle = title || c.defaultTitle || 'Algo salió mal';
    const resolvedMessage = message || c.defaultMessage || 'Ocurrió un error inesperado. Inténtalo de nuevo o vuelve al inicio.';

    return (
        <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
            `}</style>
            <div className="fixed inset-0 pointer-events-none opacity-[0.015]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }}
            />
            <div className="relative max-w-3xl mx-auto px-6 py-8">
                <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
                    <div className="text-6xl mb-5">{emoji}</div>
                    <h1 className="text-3xl font-black text-white mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>
                        {resolvedTitle}
                    </h1>
                    <p className="text-slate-400 mb-8 max-w-md">
                        {resolvedMessage}
                    </p>
                    <div className="flex gap-3">
                        {onRetry && (
                            <button onClick={onRetry}
                                className="px-6 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition">
                                Reintentar
                            </button>
                        )}
                        <a href="/"
                            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold rounded-xl transition">
                            Volver al inicio
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
