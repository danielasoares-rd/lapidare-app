import { supabase } from '../lib/supabase';

const BUCKET = 'documentos';

/**
 * Caminho do arquivo no bucket. Registros antigos guardam a URL pública
 * inteira (…/object/public/documentos/<caminho>); os novos, só o caminho.
 * Devolve null para link externo.
 */
function caminhoDo(valor) {
  const marca = `/object/public/${BUCKET}/`;
  const i = valor.indexOf(marca);
  if (i >= 0) return decodeURIComponent(valor.slice(i + marca.length).split('?')[0]);
  return /^https?:\/\//.test(valor) ? null : valor;
}

/**
 * Link de PDF da paciente. O bucket é privado: ao tocar, cria um link
 * temporário (só a nutri dona e a própria paciente conseguem).
 */
export default function LinkDocumento({ valor, children, ...props }) {
  async function abrir(e) {
    e.preventDefault();
    // A aba abre já no toque: depois do await o celular bloqueia pop-up.
    const aba = window.open('', '_blank');
    if (aba) aba.opener = null;
    const caminho = caminhoDo(valor);
    let url = valor;
    if (caminho) {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(caminho, 300);
      if (error) {
        aba?.close();
        alert('Não consegui abrir o documento. Tente de novo em instantes.');
        return;
      }
      url = data.signedUrl;
    }
    if (aba) aba.location.replace(url);
    else window.location.assign(url);
  }

  return <a href="#documento" onClick={abrir} {...props}>{children}</a>;
}
