import Layout from '../components/Layout';
import SpotifyLoginButton from '../components/SpotifyLoginButton';

export default function Login() {
  return (
    <Layout>
      <div className="max-w-sm mx-auto mt-12 text-center">
        <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
          Iniciar sesión
        </h1>
        <p className="text-slate-500 text-sm mb-8">
          Conecta tu cuenta de Spotify (Premium) para jugar con tus playlists.
        </p>
        <SpotifyLoginButton className="w-full py-3" />
      </div>
    </Layout>
  );
}
