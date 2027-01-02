(()=>{
const online=()=>{try{db;return true}catch(e){return false}};
const connected=()=>{try{return !!me}catch(e){return false}};
window.compte=()=>{if(online())return openSocial();tab='social';render()};
if(!online())views.social=()=>'<h1>Compte</h1><div class="c">La connexion n’est pas disponible : le fichier social.js ne se charge pas. Vérifie son nom et les guillemets autour de tes deux valeurs.</div>';
render();
})();
