// Franja "Sin conexión" arriba del contenido (HU-03-CA7). Se quita sola al volver la conexión
// y lo anuncia a los lectores de pantalla.
import { Alert } from '@/components/Alert.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useConnectionStatus } from '@/hooks/useOnlineStatus.ts';
import styles from './OfflineBanner.module.css';

export function OfflineBanner() {
  const { estado } = useInterface();
  const connection = useConnectionStatus();

  return (
    // Región viva siempre presente, para que el anuncio se lea al aparecer el texto.
    <div role="status">
      {connection === 'offline' && (
        <Alert variant="warning" icon="wifiOff" className={styles.banner}>
          <p>{estado.sinConexion}</p>
        </Alert>
      )}
      {connection === 'recovered' && <p className="visually-hidden">{estado.conexionRecuperada}</p>}
    </div>
  );
}
