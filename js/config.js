/* Reglages a modifier si besoin. */
window.RB_CONFIG = {
  /* Adresse du site GitHub Pages, par exemple 'https://monpseudo.github.io/rebirth/'.
     L'app Android l'utilise pour le bouton Partager. Laisser vide = partage du code seul. */
  siteUrl: '',

  /* Connexion directe entre les deux telephones (PeerJS). {} = serveur public de PeerJS. */
  peer: {},
  ice: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ],

  /* Relais de secours si la connexion directe echoue (serveurs MQTT publics, WebSocket securise). */
  brokers: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  topic: 'rebirth-second-silence/v1/'
};
