"use strict";

try {
  for (const s of [localStorage, sessionStorage])
    for (const k of Object.keys(s))
      if (k.startsWith("folio")) {
        const n = "novelia" + k.slice(5);
        if (s.getItem(n) === null) s.setItem(n, s.getItem(k));
        s.removeItem(k);
      }
} catch (e) {}

const LANG = (() => {
  let l;
  try {
    l = localStorage.noveliaLang;
  } catch (e) {}
  return l === "fr" || l === "en" ? l : /^fr/i.test(navigator.language || "") ? "fr" : "en";
})();
document.documentElement.lang = LANG;
const TX = {
  fr: {
    decoBtn: "Décorer",
    decoAdd: "Ajouter une décoration",
    decoSeps: "Serre-livres",
    decoHide: "Masquer les décorations",
    decoShow: "Afficher les décorations",
    dView: "Voir en 3D",
    decoHelp:
      "Glissez une décoration pour la déplacer, même sur une étagère vide (au doigt : appuyez un instant, puis glissez). Touchez-la pour changer sa taille ou la retirer.",
    decoPhoto: "Votre photo",
    deco3d: "Un modèle 3D (.glb)",
    deco3dTip:
      "Photo : posée dans un cadre. Modèle 3D : fichier glTF binaire (.glb), 20 Mo max. ; touchez-le sur l’étagère pour le voir tourner.",
    modelBig: "Modèle trop lourd (20 Mo max.)",
    badModel: "Ce modèle 3D ne peut pas être affiché",
    noModel: "Modèle 3D indisponible hors connexion",
    model3d: "Modèle 3D",
    m3Tip: "Glissez pour le faire tourner",
    dLeft: "Vers la gauche",
    dRight: "Vers la droite",
    dSmall: "Plus petite",
    dBig: "Plus grande",
    dDel: "Retirer",
    dk_succ: "Succulente",
    dk_snake: "Sansevière",
    dk_stack: "Pile de livres",
    dk_bear: "Ourson",
    dk_bunny: "Lapin",
    dk_cat: "Chat",
    dk_lamp: "Lampe",
    dk_globe: "Globe",
    dk_candle: "Bougie",
    dk_hourglass: "Sablier",
    dk_vase: "Bouquet",
    dk_cactus: "Cactus",
    dk_mug: "Tasse",
    dk_clock: "Réveil",
    dk_owl: "Chouette",
    dk_frame: "Tableau",
    dk_bookend: "Serre-livre en métal",
    dk_brass: "Serre-livre en laiton",
    dk_marble: "Serre-livre en marbre",
    dk_divider: "Intercalaire",
    filters: "Filtres",
    fShow: "Afficher les livres",
    fUnread: "Pas encore commencés",
    fReading: "En cours de lecture",
    fDone: "Terminés",
    fCols: "Collections",
    fInCol: "Masquer les livres rangés dans une collection",
    fHideCol: "Masquer « {t} »",
    fReset: "Tout afficher",
    hidden1: "{n} livre masqué par les filtres",
    hiddenN: "{n} livres masqués par les filtres",
    postitT: "Ajouter un post-it",
    showAll: "Filtres",
    allHidden: "Tous les livres sont masqués par les filtres.",
    facesT: "Couverture et dos (vue 3D)",
    faceFront: "Couverture",
    faceBack: "Dos",
    camFront: "Cadrez la couverture du livre",
    camBack: "Cadrez le dos du livre (4e de couverture)",
    photoSaved: "Photo enregistrée",
    updWeb: "Nouvelle version de Novelia",
    updApp: "Mise à jour de l’application : {v}",
    updGo: "Mettre à jour",
    updGet: "Téléchargement… {p}",
    updFail: "Mise à jour impossible",
    dysFont: "OpenDyslexic (dyslexie)",
    backSite: "Site de Novelia",
    terms: "Conditions d’utilisation",
    privacy: "Confidentialité",
    cookies: "Cookies",
    cookieManage: "Gérer les cookies",
    footLegal: "Légal",
    notice: "Mentions légales",
    regLegal:
      'En cliquant sur « Créer un compte », vous acceptez les <a href="/conditions" target="_blank" rel="noopener">conditions d’utilisation</a>. Vos données sont traitées selon la <a href="/confidentialite" target="_blank" rel="noopener">charte de confidentialité</a>.',
    updOld: "Une nouvelle version de l’appli Novelia est disponible",
    updDl: "Télécharger",
    updCheck: "Rechercher une mise à jour",
    updNone: "Novelia {v} est à jour",
    writeT: "Écrire un livre",
    listenT: "Lecture à voix haute",
    epubSaved: "EPUB enregistré",
    siteLink: "Site de Novelia",
    sync: "Synchroniser",
    myAccount: "Mon compte",
    addBooks: "Ajouter des livres",
    add: "Ajouter",
    searchPh: "Rechercher un titre ou un auteur",
    dropHere: "Déposez vos fichiers EPUB",
    library: "Bibliothèque",
    bookmark: "Marque-page",
    tocNotes: "Sommaire et notes",
    appearance: "Apparence",
    customColors: "Couleurs perso",
    background: "Fond",
    text: "Texte",
    font: "Police",
    bookFont: "Police du livre",
    ptShow: "Afficher les post-it",
    size: "Taille",
    lineHeight: "Interligne",
    margins: "Marges",
    justify: "Texte justifié",
    autoScroll: "Défilement automatique",
    focusMode: "Mode focus (paragraphe par paragraphe)",
    skip: "Aller au contenu",
    a11y: "Accessibilité : non conforme",
    myData: "Vos données",
    statsOn: "Statistiques de lecture",
    statsOnTxt:
      "Temps de lecture, pages et badges. Désactivez pour ne plus rien enregistrer et effacer ce qui l’a été.",
    confirmStatsOff: "Effacer vos statistiques de lecture et ne plus en enregistrer ?",
    statsGone: "Statistiques effacées",
    dataCopy: "Télécharger mes données",
    dataCopyTxt:
      "Un fichier ZIP avec vos livres, vos notes, vos manuscrits et toutes les informations de votre compte, dans des formats ouverts.",
    dataCopyGo: "Téléchargement lancé",
    dataCopyOld: "Mettez l’appli Android à jour, ou faites-le depuis un navigateur.",
    dataRights: "Vos droits et notre contact",
    myShares: "Partages en cours",
    shareUntil: "Lien valable jusqu’au {d}",
    shareStop: "Arrêter",
    shareStopped: "Partage arrêté : le lien ne marche plus",
    changeMail: "Changer d’adresse e-mail",
    newMail: "Nouvelle adresse e-mail",
    mailAsked: "Lien de confirmation envoyé à la nouvelle adresse",
    mailChanged: "Adresse e-mail modifiée",
    nudge: "Rappels de lecture",
    nudgeTxt: "Une petite notification vers 19 h, seulement si vous n’avez pas encore lu sur ce téléphone aujourd’hui.",
    nudgeDenied: "Autorisez d’abord les notifications de Novelia dans les réglages d’Android.",
    nudges: [
      "📚 Vos livres ont voté|À l’unanimité, ils veulent être ouverts ce soir.",
      "🧦 Votre marque-page s’ennuie|Il compte les virgules pour passer le temps.",
      "🕵️ Avis de recherche|Personne disparue en plein chapitre. Vue pour la dernière fois en train de scroller.",
      "🐛 Aucun ver à signaler|Dans vos livres, le seul rat de bibliothèque qui manque, c’est vous.",
      "🍿 Meilleur qu’une série|Pas de pub, pas de saison annulée. Juste une page ou deux ?",
      "😴 Votre oreiller témoigne|« Encore un chapitre », c’est ma phrase préférée.",
      "🧙 Le héros est bloqué|Sans vous, il ne peut même pas tourner la page.",
      "📱 Message de votre pouce|J’ai assez scrollé. Je veux tourner des pages.",
      "🎭 Le méchant prend de l’avance|Pendant que vous ne lisez pas, il prépare son plan.",
      "🐈 Même un chat ferait un effort|Cinq minutes de lecture, puis retour à la sieste.",
    ].join("\n"),
    nudgesB: [
      "😢 « {b} » se sent seul|Il a rangé ses chapitres tout seul, par ordre de tristesse.",
      "💔 « {b} » vous a laissé un vu|Et vous n’avez même pas répondu.",
      "🔔 « {b} » demande de vos nouvelles|On lui dit que vous avez piscine, ou vous passez ?",
    ].join("\n"),
    discord: "Afficher ma lecture sur Discord",
    discordTxt:
      "Votre profil Discord montre le titre, la page et le temps de lecture ; sur l’accueil, le nombre de livres et le temps lu dans la journée. Avec un compte, la couverture du livre est mise en ligne sur une adresse secrète le temps de la lecture.",
    discordPage: "Page {n} sur {m}",
    discordHome: "Dans la bibliothèque",
    discordDay: "{d} de lecture aujourd’hui",
    lookT: "Définition et traduction",
    lookDef: "Définition",
    lookTr: "Traduction",
    lookNone: "Rien trouvé.",
    lookLogin: "Connectez-vous pour voir la définition et la traduction ici.",
    lookFail: "Recherche impossible pour le moment.",
    lookWait: "Recherche…",
    lookWeb: "Traduire sur le web",
    autoSpeed: "Vitesse",
    lightAuto: "Luminosité auto (capteur)",
    bright: "Luminosité",
    warm: "Filtre lumière bleue",
    pages: "Pages",
    scroll: "Défilement",
    typography: "Typographie",
    paraSpace: "Espace entre paragraphes",
    weight: "Graisse",
    letterSpace: "Espacement des lettres",
    indent: "Retrait de première ligne",
    indBook: "Livre",
    indNone: "Aucun",
    indNormal: "Normal",
    indWide: "Large",
    resetLook: "Réinitialiser l’apparence",
    syncLook: "Synchronisation entre appareils",
    syncLookTxt:
      "Décochez ce que cet appareil doit garder pour lui : il ne l’enverra plus et ne recevra plus celui des autres.",
    sg_colors: "Thème et couleurs",
    sg_font: "Police",
    sg_size: "Taille du texte",
    sg_spacing: "Interligne et typographie",
    sg_margin: "Marges",
    sg_layout: "Justification, pages ou défilement",
    th_clair: "Clair",
    th_sepia: "Sépia",
    th_sombre: "Sombre",
    th_noir: "Noir",
    th_gris: "Gris",
    th_nuit: "Nuit",
    th_foret: "Forêt",
    w300: "Fine",
    w400: "Normale",
    w500: "Moyenne",
    w600: "Demi-grasse",
    w700: "Grasse",
    bookPara: "Livre",
    normal: "Normal",
    untitled: "Sans titre",
    finished: "Terminé",
    books1: "{n} livre",
    booksN: "{n} livres",
    emptyLib: "Votre bibliothèque est vide",
    emptyLibTxt:
      "Ajoutez des fichiers EPUB ou glissez-les ici.<br>Connectez-vous pour retrouver ceux de vos autres appareils.",
    addBook: "Ajouter un livre",
    resume: "Reprendre la lecture",
    noMatch: "Aucun livre ne correspond à cette recherche.",
    options: "Options",
    confirmRemove:
      "Retirer « {t} » de la bibliothèque ?\nSes marque-pages et surlignages seront aussi supprimés.",
    unreadable: "Fichier illisible : {f}",
    added1: "{n} livre ajouté",
    addedN: "{n} livres ajoutés",
    dup1: "Ce livre a déjà été ajouté",
    dupN: "{n} livres avaient déjà été ajoutés",
    lookReset: "Apparence réinitialisée",
    tips: "Balayez pour tourner les pages · pincez pour la taille · glissez vers le haut pour vos notes",
    bmRemoved: "Marque-page retiré",
    bmAdded: "Marque-page ajouté",
    delHl: "Retirer le surlignage",
    copied: "Copié",
    copyFail: "Copie impossible sur ce navigateur",
    resumedOther: "Repris à la position de l’autre appareil",
    synced: "Synchronisé",
    syncFail: "Synchronisation impossible",
    noName: "Sans pseudo",
    mfaOnState: '<span class="ok">Activée</span> · {n} code(s) de secours restant(s)',
    mfaOffState: '<span class="warn">Désactivée</span> · fortement recommandée',
    justNow: "à l’instant",
    minAgo: "il y a {n} min",
    hAgo: "il y a {n} h",
    sessLine: "{ago} · IP {ip} · connecté le {d}",
    thisDevice: "Cet appareil",
    signOut: "Déconnecter",
    deviceOut: "Appareil déconnecté",
    expired: "Session expirée : reconnectez-vous",
    unreachable: "Serveur injoignable",
    badImage: "Image illisible",
    photoOk: "Photo de profil mise à jour",
    photoRemoved: "Photo retirée",
    nameSaved: "Pseudo enregistré",
    pwMismatch: "Les deux mots de passe ne correspondent pas",
    pwChanged: "Mot de passe changé, autres appareils déconnectés",
    devicesOut: "{n} appareil(s) déconnecté(s)",
    confirmDelAcc: "Supprimer définitivement votre compte ? Cette action est irréversible.",
    accDeleted: "Compte supprimé",
    mfaOnT: "Activer la double authentification",
    mfaOnTxt: "Confirmez votre mot de passe pour continuer.",
    codesT: "Nouveaux codes de secours",
    codesTxt: "Les anciens codes ne fonctionneront plus.",
    mfaOffT: "Désactiver la double authentification",
    mfaOffTxt: "Votre compte ne sera plus protégé que par le mot de passe.",
    mfaDisabled: "Double authentification désactivée",
    mfaApps: "Applis d’authentification",
    mfaAppN: "Appli d’authentification {n}",
    mfaAppName: "Nom de l’appli (facultatif)",
    mfaAppNamePh: "Aegis, téléphone de secours…",
    mfaAddT: "Ajouter une appli d’authentification",
    mfaAddTxt: "Confirmez votre mot de passe et un code de votre appli actuelle.",
    mfaAdded: "Appli d’authentification ajoutée",
    mfaDelT: "Retirer cette appli d’authentification",
    mfaDelTxt: "Ses codes ne fonctionneront plus.",
    mfaRemoved: "Appli d’authentification retirée",
    authUseCode: "Utiliser un code de double authentification à la place",
    authUsePw: "Utiliser le mot de passe à la place",
    codesCopied: "Codes copiés",
    codesCopyFail: "Copie impossible : sélectionnez les codes",
    codesFile: "Codes de secours Novelia ({e})\nChaque code ne fonctionne qu'une fois.",
    codesName: "novelia-codes-de-secours.txt",
    error: "Erreur {s}",
    badCode: "Code incorrect",
    pwResetDone: "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
    loggedOut: "Déconnecté",
    verified: "Adresse confirmée ! Vous pouvez maintenant vous connecter.",
    updated1: "{n} livre mis à jour",
    updatedN: "{n} livres mis à jour",
    syncError: "Échec de la synchro",
    accTitleIn: "Mon compte",
    accTitleOut: "Compte Novelia",
    changePhoto: "Changer la photo",
    remove: "Retirer",
    syncedBooks: "livres synchronisés",
    memberSince: "membre depuis",
    profile: "Profil",
    pseudo: "Pseudo",
    pseudoPh: "Comment vous appeler ?",
    save: "Enregistrer",
    security: "Sécurité",
    mfa: "Double authentification",
    enable: "Activer",
    disable: "Désactiver",
    newCodes: "Nouveaux codes de secours",
    changePw: "Changer le mot de passe",
    curPw: "Mot de passe actuel",
    newPw: "Nouveau mot de passe",
    pwMin: "10 caractères minimum",
    confirm: "Confirmer",
    mfaCode: "Code de double authentification",
    devices: "Appareils connectés",
    logOthers: "Déconnecter les autres appareils",
    logout: "Se déconnecter",
    danger: "Zone sensible",
    delAccount: "Supprimer mon compte…",
    delAccountTxt:
      "Efface définitivement votre compte, vos livres synchronisés, votre progression et vos notes du serveur. Les livres déjà présents sur cet appareil sont conservés.",
    password: "Mot de passe",
    showPw: "Afficher le mot de passe",
    hidePw: "Masquer le mot de passe",
    delForever: "Supprimer définitivement",
    loginIntro:
      "Connectez-vous pour retrouver vos livres, vos collections et votre progression sur tous vos appareils.",
    email: "Email",
    remember: "Se souvenir de moi",
    regIntro: "Créez un compte pour synchroniser vos livres, vos collections et votre progression.",
    login: "Se connecter",
    register: "Créer un compte",
    forgot: "Mot de passe oublié ?",
    pkLogin: "Se connecter avec une clé d’accès",
    pkCancel: "Clé d’accès annulée ou indisponible sur cet appareil",
    pkUnsupported: "Ce navigateur ne permet pas d’ajouter une clé d’accès",
    passkeys: "Clés d’accès",
    passkeysTxt:
      "Connexion sans mot de passe avec Face ID, Touch ID, Windows Hello ou votre téléphone.",
    pkAddT: "Ajouter une clé d’accès",
    pkAddTxt: "Confirmez votre identité, puis suivez les instructions de votre appareil.",
    pkAdded: "Clé d’accès ajoutée",
    pkRemoved: "Clé d’accès supprimée",
    pkLine: "Ajoutée le {d} · {u}",
    pkNever: "jamais utilisée",
    pkUsed: "utilisée {ago}",
    mfaByMail: "Recevoir un code par mail",
    mfaByDevice: "Valider depuis un autre appareil",
    mfaMailSent: "Code envoyé : regardez votre boîte mail",
    mfaDevTxt: "Sur un appareil déjà connecté, ouvrez Novelia et choisissez ce nombre :",
    lrT: "Demande de connexion",
    lrTxt:
      "Quelqu’un essaie de se connecter à votre compte depuis {device} (IP {ip}). Si c’est vous, choisissez le nombre affiché sur cet appareil.",
    lrDeny: "Ce n’est pas moi",
    lrOk: "Connexion validée",
    lrDenied: "Connexion refusée",
    unverified: "Votre adresse n’est pas encore confirmée : cliquez sur le lien reçu par mail.",
    resend: "Renvoyer le mail de confirmation",
    mfaIntro:
      "Entrez le code à 6 chiffres de votre application d’authentification, un code reçu par mail ou un code de secours.",
    code: "Code",
    validate: "Valider",
    cancel: "Annuler",
    forgotIntro:
      "Entrez votre adresse : vous recevrez un lien pour choisir un nouveau mot de passe.",
    sendLink: "Envoyer le lien",
    back: "Retour",
    resetIntro:
      "Choisissez un nouveau mot de passe (10 caractères minimum). Tous vos appareils seront déconnectés.",
    mfaOrRecovery: "Code de double authentification (ou code de secours)",
    backToLogin: "Retour à la connexion",
    language: "Langue",
    langAuto: "Automatique",
    onMobile: "Novelia sur mobile",
    mobileT: "Novelia sur votre téléphone",
    mobileQrIn: "Ce QR code vous connecte directement à votre compte. Il ne marche qu’une fois, pendant 2 minutes.",
    mobileTxt:
      "Scannez ce code avec votre téléphone pour ouvrir Novelia, puis installez-le comme une appli :",
    mobileAndroid: "<b>Android (Chrome)</b> : menu ⋮ › <b>Installer l’application</b>",
    mobileIos: "<b>iPhone (Safari)</b> : bouton Partager › <b>Sur l’écran d’accueil</b>",
    mobileSync:
      "Connectez-vous avec le même compte : vos livres, vos notes et vos collections vous y attendent.",
    mfaStep1:
      "1. Scannez ce QR code avec une application d’authentification (Aegis, 2FAS, Google Authenticator, Bitwarden…).",
    orKey: "ou saisissez cette clé :",
    mfaStep2: "2. Entrez le code à 6 chiffres affiché par l’application.",
    recoveryCodes: "Codes de secours",
    recoveryTxt:
      "Chacun ne sert qu’une fois et remplace le code de l’application si vous perdez votre téléphone. Gardez-les en lieu sûr : ils ne seront plus affichés.",
    copy: "Copier",
    download: "Télécharger",
    codesSaved: "J’ai mis mes codes en lieu sûr",
    authTitle: "Confirmez votre identité",

    collections: "Collections",
    newCol: "Nouvelle collection",
    newColQ: "Nom de la nouvelle collection",
    renameColQ: "Renommer la collection",
    colName: "Ma collection",
    allBooks: "Tous les livres",
    colEmpty: "Cette collection est vide",
    colEmptyTxt: "Ajoutez-y des livres de votre bibliothèque.",
    addToCol: "Ajouter des livres",
    rename: "Renommer",
    deleteCol: "Supprimer la collection",
    deleteColTip: "Supprimer une collection ne supprime pas ses livres.",
    confirmDelCol: "Supprimer la collection « {t} » ? Les livres restent dans votre bibliothèque.",
    colDeleted: "Collection supprimée",
    addToColT: "Ajouter à « {t} »",
    done: "Terminé",
    ok: "OK",
    inCols: "Dans {n} collection(s)",
    noCols: "Aucune collection pour l’instant.",
    colCreated: "Collection « {t} » créée",
    cover: "Couverture",
    chooseImage: "Choisir une image…",
    origCover: "Couverture d’origine",
    coverTip:
      "Astuce : dans un livre, faites un clic droit (ou un appui long sur téléphone) sur une illustration pour en faire la couverture.",
    removeBook: "Retirer de la bibliothèque",
    renameBookQ: "Nouveau titre du livre",
    renamed: "Livre renommé",
    myRating: "Ma note",
    starsN: "{n} sur 5",
    reviewLabel: "Commentaire (facultatif)",
    reviewTip: "Votre avis reste privé : il est seulement synchronisé entre vos appareils.",
    rated: "Note enregistrée",
    reviewSaved: "Commentaire enregistré",
    clearReview: "Effacer la note",
    reviewCleared: "Note effacée",
    rateAskT: "Vous avez terminé « {t} »",
    rateAskSub: "Une note ou un mot sur ce livre ? C’est facultatif.",
    share: "Partager",
    shareT: "Partager « {t} »",
    shareNotes: "Avec mes notes (surlignages, marque-pages, post-it)",
    shareMake: "Créer le lien",
    shareCopy: "Copier le lien",
    shareCopied: "Lien copié : envoyez-le à qui vous voulez",
    shareTip:
      "Le lien reste valable 30 jours. Toute personne qui a un compte Novelia peut ajouter le livre à sa bibliothèque ; les notes sont celles d’aujourd’hui.",
    shareLogin: "Connectez-vous à votre compte Novelia pour partager un livre",
    shareLoginOpen:
      "Connectez-vous à votre compte Novelia pour ajouter le livre qu’on vous a partagé",
    shareAsk: "{n} vous partage « {t} ».\nL’ajouter à votre bibliothèque ?",
    shareAskN: "{n} vous partage « {t} », avec ses notes.\nL’ajouter à votre bibliothèque ?",
    someone: "Quelqu’un",
    shareAdded: "Livre ajouté à votre bibliothèque",
    readStatus: "Lecture",
    markDone: "Marquer comme terminé",
    markUnread: "Marquer comme non lu",
    autoReading: "En cours",
    autoUnread: "Non lus",
    autoDone: "Terminés",
    autoFav: "Favoris",
    favAdd: "Ajouter aux favoris",
    favDel: "Retirer des favoris",
    favAdded: "Ajouté aux favoris",
    favRemoved: "Retiré des favoris",
    markedDone: "Rangé dans « Terminés »",
    markedUnread: "Rangé dans « Non lus »",
    autoTip: "Catégorie automatique",
    rack: "Étagère",
    rackAll: "Tout voir",
    addPaper: "Livre papier",
    addPaperT: "Ajouter un livre papier",
    editSpine: "Sur l’étagère",
    titleF: "Titre",
    authorF: "Auteur",
    takePhoto: "Photographier la tranche",
    camHint: "Placez la tranche du livre dans le cadre",
    camWidth: "Épaisseur",
    camNo: "Caméra indisponible : choisissez une photo",
    cropT: "Recadrer",
    cropHint: "Ajustez le cadre sur la tranche",
    useCrop: "Utiliser",
    importImg: "Importer une image",
    rotate: "Faire pivoter",
    removePhoto: "Retirer la photo",
    openBook: "Ouvrir le livre",
    removePaper: "Retirer de l’étagère",
    spineSet: "Tranche mise à jour",
    spinePhotoOff: "Photo retirée",
    paperAdded: "« {t} » rangé sur l’étagère",
    paperRemoved: "Livre retiré de l’étagère",
    needTitle: "Indiquez au moins le titre",
    confirmRemovePaper: "Retirer « {t} » de l’étagère ?",
    editSpine: "Tranche et infos",
    sortAuthor: "Auteur",
    sortTitle: "Titre",
    sortRecent: "Récents",
    sortCustom: "Perso",
    kindBook: "Livre numérique",
    kindPaper: "Livre papier",
    decoT: "Décorations",
    decoT: "Decorations",
    rackTip:
      "Photographiez la tranche de vos livres, numériques ou papier : votre étagère se compose, et vous suit sur tous vos appareils.",
    spineTip: "Astuce : livre debout, tranche bien droite et cadrée serrée.",
    fold: "Replier",
    unfold: "Déplier",
    useAsCover: "Utiliser comme couverture",
    coverSet: "Couverture mise à jour",
    coverReset: "Couverture d’origine rétablie",
    customCover: "Couverture personnalisée",
    bookOptions: "Options du livre",
  },
  en: {
    decoBtn: "Decorate",
    decoAdd: "Add a decoration",
    decoSeps: "Bookends",
    decoHide: "Hide decorations",
    decoShow: "Show decorations",
    dView: "View in 3D",
    decoHelp:
      "Drag a decoration to move it, even onto an empty shelf (with a finger: press for a moment, then drag). Tap it to resize or remove it.",
    decoPhoto: "Your photo",
    deco3d: "A 3D model (.glb)",
    deco3dTip:
      "Photo: placed in a frame. 3D model: binary glTF file (.glb), 20 MB max.; tap it on the shelf to watch it turn.",
    modelBig: "Model too large (20 MB max.)",
    badModel: "This 3D model can’t be displayed",
    noModel: "3D model unavailable offline",
    model3d: "3D model",
    m3Tip: "Drag to turn it",
    dLeft: "Move left",
    dRight: "Move right",
    dSmall: "Smaller",
    dBig: "Larger",
    dDel: "Remove",
    dk_succ: "Succulent",
    dk_snake: "Snake plant",
    dk_stack: "Book stack",
    dk_bear: "Teddy bear",
    dk_bunny: "Bunny",
    dk_cat: "Cat",
    dk_lamp: "Lamp",
    dk_globe: "Globe",
    dk_candle: "Candle",
    dk_hourglass: "Hourglass",
    dk_vase: "Bouquet",
    dk_cactus: "Cactus",
    dk_mug: "Mug",
    dk_clock: "Alarm clock",
    dk_owl: "Owl",
    dk_frame: "Painting",
    dk_bookend: "Metal bookend",
    dk_brass: "Brass bookend",
    dk_marble: "Marble bookend",
    dk_divider: "Divider",
    filters: "Filters",
    fShow: "Show books",
    fUnread: "Not started yet",
    fReading: "Currently reading",
    fDone: "Finished",
    fCols: "Collections",
    fInCol: "Hide books already in a collection",
    fHideCol: "Hide “{t}”",
    fReset: "Show everything",
    hidden1: "{n} book hidden by filters",
    hiddenN: "{n} books hidden by filters",
    postitT: "Add a sticky note",
    showAll: "Filters",
    allHidden: "All books are hidden by the filters.",
    facesT: "Cover and back (3D view)",
    faceFront: "Cover",
    faceBack: "Back",
    camFront: "Fit the book’s cover in the frame",
    camBack: "Fit the back cover in the frame",
    photoSaved: "Photo saved",
    updWeb: "New version of Novelia",
    updApp: "App update available: {v}",
    updGo: "Update",
    updGet: "Downloading… {p}",
    updFail: "Update failed",
    dysFont: "OpenDyslexic (dyslexia)",
    backSite: "Novelia website",
    terms: "Terms of use",
    privacy: "Privacy",
    cookies: "Cookies",
    cookieManage: "Manage cookies",
    footLegal: "Legal",
    notice: "Legal notice",
    regLegal:
      'By clicking “Create an account”, you accept the <a href="/conditions" target="_blank" rel="noopener">terms of use</a>. Your data is handled under the <a href="/confidentialite" target="_blank" rel="noopener">privacy policy</a>.',
    updOld: "A new version of the Novelia app is available",
    updDl: "Download",
    updCheck: "Check for updates",
    updNone: "Novelia {v} is up to date",
    writeT: "Write a book",
    listenT: "Read aloud",
    epubSaved: "EPUB saved",
    siteLink: "Novelia website",
    sync: "Sync",
    myAccount: "My account",
    addBooks: "Add books",
    add: "Add",
    searchPh: "Search by title or author",
    dropHere: "Drop your EPUB files",
    library: "Library",
    bookmark: "Bookmark",
    tocNotes: "Contents and notes",
    appearance: "Appearance",
    customColors: "Custom colours",
    background: "Background",
    text: "Text",
    font: "Font",
    bookFont: "Book’s font",
    ptShow: "Show sticky notes",
    size: "Size",
    lineHeight: "Line spacing",
    margins: "Margins",
    justify: "Justified text",
    autoScroll: "Auto scroll",
    focusMode: "Focus mode (paragraph by paragraph)",
    skip: "Skip to content",
    a11y: "Accessibility: not compliant",
    myData: "Your data",
    statsOn: "Reading statistics",
    statsOnTxt:
      "Reading time, pages and badges. Turn off to stop recording and erase what was recorded.",
    confirmStatsOff: "Erase your reading statistics and stop recording them?",
    statsGone: "Statistics erased",
    dataCopy: "Download my data",
    dataCopyTxt:
      "A ZIP file with your books, notes, writing and everything held on your account, in open formats.",
    dataCopyGo: "Download started",
    dataCopyOld: "Update the Android app, or do this from a browser.",
    dataRights: "Your rights and how to reach us",
    myShares: "Active shares",
    shareUntil: "Link valid until {d}",
    shareStop: "Stop",
    shareStopped: "Sharing stopped: the link no longer works",
    changeMail: "Change email address",
    newMail: "New email address",
    mailAsked: "Confirmation link sent to the new address",
    mailChanged: "Email address changed",
    nudge: "Reading reminders",
    nudgeTxt: "A little notification around 7 pm, only if you haven’t read on this phone today.",
    nudgeDenied: "First allow Novelia notifications in Android settings.",
    nudges: [
      "📚 Your books took a vote|They unanimously want to be opened tonight.",
      "🧦 Your bookmark is bored|It has started counting commas.",
      "🕵️ Missing reader|Last seen scrolling. Please return to your book.",
      "🐛 No bookworms found|The only one missing from your shelf is you.",
      "🍿 Better than a series|No ads, no cancelled season. Just a page or two?",
      "😴 A word from your pillow|“One more chapter” is my favourite sentence.",
      "🧙 The hero is stuck|Without you, they can’t even turn the page.",
      "📱 Message from your thumb|Enough scrolling. I want to turn pages.",
      "🎭 The villain is getting ahead|While you’re not reading, they’re plotting.",
      "🐈 Even a cat would try harder|Five minutes of reading, then back to napping.",
    ].join("\n"),
    nudgesB: [
      "😢 “{b}” feels lonely|It has sorted its own chapters, by order of sadness.",
      "💔 “{b}” got left on read|Well, not even read. That’s the problem.",
      "🔔 “{b}” is asking about you|Shall we say you’re busy, or will you drop by?",
    ].join("\n"),
    discord: "Show my reading on Discord",
    discordTxt:
      "Your Discord profile shows the title, page and reading time; on the home page, your number of books and today’s reading time. With an account, the book cover is put online at a secret address while you read.",
    discordPage: "Page {n} of {m}",
    discordHome: "In the library",
    discordDay: "{d} read today",
    lookT: "Definition and translation",
    lookDef: "Definition",
    lookTr: "Translation",
    lookNone: "Nothing found.",
    lookLogin: "Sign in to see the definition and translation here.",
    lookFail: "Search unavailable right now.",
    lookWait: "Searching…",
    lookWeb: "Translate on the web",
    autoSpeed: "Speed",
    lightAuto: "Auto brightness (sensor)",
    bright: "Brightness",
    warm: "Blue light filter",
    pages: "Pages",
    scroll: "Scrolling",
    typography: "Typography",
    paraSpace: "Paragraph spacing",
    weight: "Weight",
    letterSpace: "Letter spacing",
    indent: "First-line indent",
    indBook: "Book",
    indNone: "None",
    indNormal: "Normal",
    indWide: "Wide",
    resetLook: "Reset appearance",
    syncLook: "Sync across devices",
    syncLookTxt:
      "Untick what this device should keep to itself: it will no longer send it, nor receive the one from your other devices.",
    sg_colors: "Theme and colours",
    sg_font: "Font",
    sg_size: "Text size",
    sg_spacing: "Line height and typography",
    sg_margin: "Margins",
    sg_layout: "Justification, pages or scrolling",
    th_clair: "Light",
    th_sepia: "Sepia",
    th_sombre: "Dark",
    th_noir: "Black",
    th_gris: "Grey",
    th_nuit: "Night",
    th_foret: "Forest",
    w300: "Light",
    w400: "Regular",
    w500: "Medium",
    w600: "Semibold",
    w700: "Bold",
    bookPara: "Book",
    normal: "Normal",
    untitled: "Untitled",
    finished: "Finished",
    books1: "{n} book",
    booksN: "{n} books",
    emptyLib: "Your library is empty",
    emptyLibTxt:
      "Add EPUB files or drop them here.<br>Sign in to get the books from your other devices.",
    addBook: "Add a book",
    resume: "Continue reading",
    noMatch: "No book matches this search.",
    options: "Options",
    confirmRemove:
      "Remove “{t}” from the library?\nIts bookmarks and highlights will be deleted too.",
    unreadable: "Unreadable file: {f}",
    added1: "{n} book added",
    addedN: "{n} books added",
    dup1: "This book has already been added",
    dupN: "{n} books had already been added",
    lookReset: "Appearance reset",
    tips: "Swipe to turn pages · pinch to resize · swipe up for your notes",
    bmRemoved: "Bookmark removed",
    bmAdded: "Bookmark added",
    delHl: "Remove highlight",
    copied: "Copied",
    copyFail: "Copying isn’t possible in this browser",
    resumedOther: "Resumed at the other device’s position",
    synced: "Synced",
    syncFail: "Sync failed",
    noName: "No name",
    mfaOnState: '<span class="ok">On</span> · {n} recovery code(s) left',
    mfaOffState: '<span class="warn">Off</span> · strongly recommended',
    justNow: "just now",
    minAgo: "{n} min ago",
    hAgo: "{n} h ago",
    sessLine: "{ago} · IP {ip} · signed in on {d}",
    thisDevice: "This device",
    signOut: "Sign out",
    deviceOut: "Device signed out",
    expired: "Session expired: sign in again",
    unreachable: "Server unreachable",
    badImage: "Unreadable image",
    photoOk: "Profile photo updated",
    photoRemoved: "Photo removed",
    nameSaved: "Name saved",
    pwMismatch: "The two passwords don’t match",
    pwChanged: "Password changed, other devices signed out",
    devicesOut: "{n} device(s) signed out",
    confirmDelAcc: "Permanently delete your account? This cannot be undone.",
    accDeleted: "Account deleted",
    mfaOnT: "Turn on two-factor authentication",
    mfaOnTxt: "Confirm your password to continue.",
    codesT: "New recovery codes",
    codesTxt: "The old codes will stop working.",
    mfaOffT: "Turn off two-factor authentication",
    mfaOffTxt: "Your account will only be protected by its password.",
    mfaDisabled: "Two-factor authentication turned off",
    mfaApps: "Authenticator apps",
    mfaAppN: "Authenticator app {n}",
    mfaAppName: "App name (optional)",
    mfaAppNamePh: "Aegis, backup phone…",
    mfaAddT: "Add an authenticator app",
    mfaAddTxt: "Confirm your password and a code from your current app.",
    mfaAdded: "Authenticator app added",
    mfaDelT: "Remove this authenticator app",
    mfaDelTxt: "Its codes will stop working.",
    mfaRemoved: "Authenticator app removed",
    authUseCode: "Use a two-factor code instead",
    authUsePw: "Use your password instead",
    codesCopied: "Codes copied",
    codesCopyFail: "Copying isn’t possible: select the codes",
    codesFile: "Novelia recovery codes ({e})\nEach code works only once.",
    codesName: "novelia-recovery-codes.txt",
    error: "Error {s}",
    badCode: "Incorrect code",
    pwResetDone: "Password changed. Sign in with your new password.",
    loggedOut: "Signed out",
    verified: "Address confirmed! You can now sign in.",
    updated1: "{n} book updated",
    updatedN: "{n} books updated",
    syncError: "Sync failed",
    accTitleIn: "My account",
    accTitleOut: "Novelia account",
    changePhoto: "Change photo",
    remove: "Remove",
    syncedBooks: "synced books",
    memberSince: "member since",
    profile: "Profile",
    pseudo: "Display name",
    pseudoPh: "What should we call you?",
    save: "Save",
    security: "Security",
    mfa: "Two-factor authentication",
    enable: "Turn on",
    disable: "Turn off",
    newCodes: "New recovery codes",
    changePw: "Change password",
    curPw: "Current password",
    newPw: "New password",
    pwMin: "10 characters minimum",
    confirm: "Confirm",
    mfaCode: "Two-factor code",
    devices: "Signed-in devices",
    logOthers: "Sign out other devices",
    logout: "Sign out",
    danger: "Danger zone",
    delAccount: "Delete my account…",
    delAccountTxt:
      "Permanently erases your account, synced books, progress and notes from the server. Books already on this device are kept.",
    password: "Password",
    showPw: "Show password",
    hidePw: "Hide password",
    delForever: "Delete permanently",
    loginIntro: "Sign in to get your books, collections and progress on all your devices.",
    email: "Email",
    remember: "Remember me",
    regIntro: "Create an account to sync your books, collections and progress.",
    login: "Sign in",
    register: "Create an account",
    forgot: "Forgot password?",
    pkLogin: "Sign in with a passkey",
    pkCancel: "Passkey cancelled or unavailable on this device",
    pkUnsupported: "This browser can’t add a passkey",
    passkeys: "Passkeys",
    passkeysTxt: "Sign in without a password using Face ID, Touch ID, Windows Hello or your phone.",
    pkAddT: "Add a passkey",
    pkAddTxt: "Confirm it’s you, then follow your device’s instructions.",
    pkAdded: "Passkey added",
    pkRemoved: "Passkey removed",
    pkLine: "Added on {d} · {u}",
    pkNever: "never used",
    pkUsed: "used {ago}",
    mfaByMail: "Get a code by email",
    mfaByDevice: "Approve from another device",
    mfaMailSent: "Code sent: check your inbox",
    mfaDevTxt: "On a device that’s already signed in, open Novelia and pick this number:",
    lrT: "Sign-in request",
    lrTxt:
      "Someone is trying to sign in to your account from {device} (IP {ip}). If it’s you, pick the number shown on that device.",
    lrDeny: "It’s not me",
    lrOk: "Sign-in approved",
    lrDenied: "Sign-in denied",
    unverified: "Your address isn’t confirmed yet: click the link you received by email.",
    resend: "Resend the confirmation email",
    mfaIntro:
      "Enter the 6-digit code from your authenticator app, a code sent by email, or a recovery code.",
    code: "Code",
    validate: "Confirm",
    cancel: "Cancel",
    forgotIntro: "Enter your address: you’ll receive a link to choose a new password.",
    sendLink: "Send the link",
    back: "Back",
    resetIntro:
      "Choose a new password (10 characters minimum). All your devices will be signed out.",
    mfaOrRecovery: "Two-factor code (or recovery code)",
    backToLogin: "Back to sign in",
    language: "Language",
    langAuto: "Automatic",
    onMobile: "Novelia on mobile",
    mobileT: "Novelia on your phone",
    mobileQrIn: "This QR code signs you straight into your account. It works once, for 2 minutes.",
    mobileTxt: "Scan this code with your phone to open Novelia, then install it like an app:",
    mobileAndroid: "<b>Android (Chrome)</b>: ⋮ menu › <b>Install app</b>",
    mobileIos: "<b>iPhone (Safari)</b>: Share button › <b>Add to Home Screen</b>",
    mobileSync: "Sign in with the same account: your books, notes and collections will be waiting.",
    mfaStep1:
      "1. Scan this QR code with an authenticator app (Aegis, 2FAS, Google Authenticator, Bitwarden…).",
    orKey: "or enter this key:",
    mfaStep2: "2. Enter the 6-digit code shown by the app.",
    recoveryCodes: "Recovery codes",
    recoveryTxt:
      "Each one works once and replaces the app’s code if you lose your phone. Keep them somewhere safe: they won’t be shown again.",
    copy: "Copy",
    download: "Download",
    codesSaved: "I’ve stored my codes safely",
    authTitle: "Confirm it’s you",
    collections: "Collections",
    newCol: "New collection",
    newColQ: "Name of the new collection",
    renameColQ: "Rename collection",
    colName: "My collection",
    allBooks: "All books",
    colEmpty: "This collection is empty",
    colEmptyTxt: "Add books from your library to it.",
    addToCol: "Add books",
    rename: "Rename",
    deleteCol: "Delete collection",
    deleteColTip: "Deleting a collection doesn’t delete its books.",
    confirmDelCol: "Delete the collection “{t}”? The books stay in your library.",
    colDeleted: "Collection deleted",
    addToColT: "Add to “{t}”",
    done: "Done",
    ok: "OK",
    inCols: "In {n} collection(s)",
    noCols: "No collections yet.",
    colCreated: "Collection “{t}” created",
    cover: "Cover",
    chooseImage: "Choose an image…",
    origCover: "Original cover",
    coverTip:
      "Tip: in a book, right-click (or long-press on a phone) an illustration to make it the cover.",
    removeBook: "Remove from library",
    renameBookQ: "New title for the book",
    renamed: "Book renamed",
    myRating: "My rating",
    starsN: "{n} out of 5",
    reviewLabel: "Comment (optional)",
    reviewTip: "Your review stays private: it is only synced between your devices.",
    rated: "Rating saved",
    reviewSaved: "Comment saved",
    clearReview: "Clear rating",
    reviewCleared: "Rating cleared",
    rateAskT: "You finished “{t}”",
    rateAskSub: "A rating or a few words about this book? It’s optional.",
    share: "Share",
    shareT: "Share “{t}”",
    shareNotes: "With my notes (highlights, bookmarks, sticky notes)",
    shareMake: "Create link",
    shareCopy: "Copy link",
    shareCopied: "Link copied: send it to anyone you like",
    shareTip:
      "The link stays valid for 30 days. Anyone with a Novelia account can add the book to their library; notes are as they are today.",
    shareLogin: "Sign in to your Novelia account to share a book",
    shareLoginOpen: "Sign in to your Novelia account to add the book shared with you",
    shareAsk: "{n} is sharing “{t}” with you.\nAdd it to your library?",
    shareAskN: "{n} is sharing “{t}” with you, with their notes.\nAdd it to your library?",
    someone: "Someone",
    shareAdded: "Book added to your library",
    readStatus: "Reading",
    markDone: "Mark as finished",
    markUnread: "Mark as unread",
    autoReading: "Reading",
    autoUnread: "Unread",
    autoDone: "Finished",
    autoFav: "Favorites",
    favAdd: "Add to favorites",
    favDel: "Remove from favorites",
    favAdded: "Added to favorites",
    favRemoved: "Removed from favorites",
    markedDone: "Moved to “Finished”",
    markedUnread: "Moved to “Unread”",
    autoTip: "Automatic category",
    rack: "Bookshelf",
    rackAll: "See all",
    addPaper: "Paper book",
    addPaperT: "Add a paper book",
    editSpine: "On the shelf",
    titleF: "Title",
    authorF: "Author",
    takePhoto: "Photograph the spine",
    camHint: "Fit the book’s spine inside the frame",
    camWidth: "Thickness",
    camNo: "Camera unavailable: pick a photo instead",
    cropT: "Crop",
    cropHint: "Adjust the frame to the spine",
    useCrop: "Use",
    importImg: "Import an image",
    rotate: "Rotate",
    removePhoto: "Remove photo",
    openBook: "Open the book",
    removePaper: "Remove from the shelf",
    spineSet: "Spine updated",
    spinePhotoOff: "Photo removed",
    paperAdded: "“{t}” added to the shelf",
    paperRemoved: "Book removed from the shelf",
    needTitle: "Enter at least the title",
    confirmRemovePaper: "Remove “{t}” from the shelf?",
    editSpine: "Spine and details",
    sortAuthor: "Author",
    sortTitle: "Title",
    sortRecent: "Recent",
    sortCustom: "Custom",
    kindBook: "Ebook",
    kindPaper: "Paper book",
    decoT: "Decorations",
    rackTip:
      "Photograph the spines of your books, digital or paper: your bookshelf builds itself and follows you on all your devices.",
    spineTip: "Tip: stand the book up, keep the spine straight and frame it tightly.",
    fold: "Collapse",
    unfold: "Expand",
    useAsCover: "Use as cover",
    coverSet: "Cover updated",
    coverReset: "Original cover restored",
    customCover: "Custom cover",
    bookOptions: "Book options",
  },
};
const t = (k, v = {}) =>
  String(TX[LANG][k] ?? TX.fr[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const tn = (n, one, many) => t(n > 1 ? many : one, { n });
const LOC = LANG === "fr" ? "fr-FR" : "en-GB";
document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
document.querySelectorAll("[data-tp]").forEach((e) => (e.placeholder = t(e.dataset.tp)));
document.querySelectorAll("[data-tt]").forEach((e) => (e.title = t(e.dataset.tt)));
document.querySelectorAll("[data-th]").forEach((e) => (e.innerHTML = t(e.dataset.th)));

const $ = (id) => document.getElementById(id),
  THEMES = {
    clair: ["#fbfbfa", "#222222"],
    sepia: ["#f4ecd8", "#3f2f22"],
    sombre: ["#1e1f24", "#d6d6d6"],
    noir: ["#000000", "#b8b8b8"],
    gris: ["#e8e8e6", "#2b2b2b"],
    nuit: ["#141a24", "#c9d1dc"],
    foret: ["#1c2420", "#cdd8c4"],
  };
const WEBFONTS = ["Literata", "Merriweather", "Lora", "Source Serif 4", "Atkinson Hyperlegible"];
const COLORS = {
    yellow: "#f6d55c",
    green: "#7bd88f",
    blue: "#6cb6ff",
    pink: "#ff8fb1",
    orange: "#ffa94d",
    red: "#ff6b6b",
    purple: "#b197fc",
    teal: "#4fd1c5",
  },
  ico = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;
document.querySelectorAll('.field input[type="password"]').forEach((inp) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "ib eye";
  const set = (on) => {
    inp.type = on ? "text" : "password";
    b.innerHTML = ico(on ? "eyeoff" : "eye");
    b.setAttribute("aria-label", t(on ? "hidePw" : "showPw"));
    b.setAttribute("aria-pressed", on);
  };
  b.onclick = (e) => {
    e.preventDefault();
    set(inp.type === "password");
  };
  inp.form?.addEventListener("submit", () => set(false));
  set(false);
  inp.after(b);
});
const SYNC_KEYS = [
  "theme",
  "bg",
  "fg",
  "font",
  "size",
  "line",
  "margin",
  "justify",
  "flow",
  "spread",
  "para",
  "indent",
  "weight",
  "letter",
];

const SYNC_GROUPS = {
  colors: ["theme", "bg", "fg"],
  font: ["font"],
  size: ["size"],
  spacing: ["line", "para", "indent", "weight", "letter"],
  margin: ["margin"],
  layout: ["justify", "flow", "spread"],
};
const synced = () =>
  SYNC_KEYS.filter(
    (k) =>
      !Object.entries(SYNC_GROUPS).some(
        ([g, ks]) => (S.nosync || []).includes(g) && ks.includes(k),
      ),
  );
const DEFAULTS = {
  theme: "clair",
  bg: "#fbfbfa",
  fg: "#222222",
  font: "",
  size: 19,
  line: 1.6,
  margin: 28,
  justify: false,
  flow: "scrolled",
  spread: false,
  para: 0,
  indent: -1,
  weight: 400,
  letter: 0,
  autoSpeed: 5,
  bright: 100,
  warm: 6500,
  lightAuto: false,
  focus: false,
  discord: false,
};
let db,
  S = Object.assign({ ...DEFAULTS, updated: 0 }, JSON.parse(localStorage.noveliaS || "{}")),
  cur = null,
  book,
  rend,
  loc,
  toc = [],
  pct = null,
  chapter = "",
  pending = null,
  tab = "toc",
  timer;
const msg = (s) => {
  const m = $("msg");
  m.textContent = s;
  m.classList.add("on");
  clearTimeout(msg.t);
  msg.t = setTimeout(() => m.classList.remove("on"), 2600);
};
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const now = () => Date.now() / 1000;

const open = () =>
  new Promise((ok, ko) => {
    const r = indexedDB.open("novelia", 3);
    r.onupgradeneeded = () => {
      const d = r.result,
        has = (n) => d.objectStoreNames.contains(n);
      if (!has("books")) d.createObjectStore("books", { keyPath: "hash" });
      if (!has("files")) d.createObjectStore("files");
      if (!has("spines")) d.createObjectStore("spines");
      if (!has("drafts")) d.createObjectStore("drafts", { keyPath: "id" });
      if (!has("snaps"))
        d.createObjectStore("snaps", { autoIncrement: true }).createIndex("id", "id");
    };
    r.onsuccess = () => {
      db = r.result;
      copyOldDb().then(ok);
    };
    r.onerror = ko;
  });
const copyOldDb = () =>
  new Promise((done) => {
    const r = indexedDB.open("folio");
    r.onupgradeneeded = () => r.transaction.abort();
    r.onerror = () => done();
    r.onsuccess = async () => {
      const old = r.result;
      try {
        for (const n of old.objectStoreNames) {
          if (!db.objectStoreNames.contains(n)) continue;
          const src = old.transaction(n).objectStore(n);
          const [keys, vals] = await Promise.all([rq(src.getAllKeys()), rq(src.getAll())]);
          const dst = tx(n, "readwrite");
          keys.forEach((k, i) => {
            const q = dst.keyPath ? dst.add(vals[i]) : dst.add(vals[i], k);
            q.onerror = (e) => {
              e.preventDefault();
              e.stopPropagation();
            };
          });
          await new Promise((ok, ko) => {
            dst.transaction.oncomplete = ok;
            dst.transaction.onerror = ko;
          });
        }
        old.close();
        indexedDB.deleteDatabase("folio");
      } catch (e) {
        old.close();
      }
      done();
    };
  });
const tx = (st, m = "readonly") => db.transaction(st, m).objectStore(st),
  rq = (r) =>
    new Promise((ok, ko) => {
      r.onsuccess = () => ok(r.result);
      r.onerror = ko;
    });
const getB = (h) => rq(tx("books").get(h)),
  putB = (b) => rq(tx("books", "readwrite").put(b)),
  allB = () => rq(tx("books").getAll()),
  delB = (h) =>
    Promise.all([rq(tx("books", "readwrite").delete(h)), rq(tx("files", "readwrite").delete(h))]);
const getSp = (id) => rq(tx("spines").get(id)),
  putSp = (id, b) => rq(tx("spines", "readwrite").put(b, id)),
  delSp = (id) => rq(tx("spines", "readwrite").delete(id));
const getD = (id) => rq(tx("drafts").get(id)),
  putD = (d) => rq(tx("drafts", "readwrite").put(d)),
  allD = () => rq(tx("drafts").getAll());
const sha1 = async (buf) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-1", buf))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
async function addBuf(buf) {
  const hash = await sha1(buf);
  if (await getB(hash)) return hash;
  const bk = ePub(buf.slice(0));
  await bk.ready;
  const md = await bk.loaded.metadata;
  let cover = null;
  try {
    const u = await bk.coverUrl();
    if (u) cover = await loadImg(u).then((i) => toBlob(i, 600, 900));
  } catch (e) {}
  await rq(tx("files", "readwrite").put(buf, hash));
  await putB({
    hash,
    title: md.title || t("untitled"),
    author: md.creator || "",
    cover,
    cfi: "",
    progress: 0,
    posUpdated: 0,
    added: Date.now(),
    bookmarks: [],
    highlights: [],
  });
  bk.destroy();
  return hash;
}

const loadImg = (src) =>
  new Promise((ok, ko) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = ko;
    i.src = src;
  });

function toBlob(img, mw = 600, mh = 900) {
  const w = img.naturalWidth || img.width,
    h = img.naturalHeight || img.height;
  if (!w || !h) return Promise.reject(new Error("img"));
  const k = Math.min(1, mw / w, mh / h),
    c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, ko) =>
    c.toBlob((b) => (b ? ok(b) : ko(new Error("img"))), "image/jpeg", 0.88),
  );
}
async function fileToCover(f) {
  const u = URL.createObjectURL(f);
  try {
    return await toBlob(await loadImg(u));
  } finally {
    URL.revokeObjectURL(u);
  }
}

let COLS = (() => {
  try {
    return JSON.parse(localStorage.noveliaCols || "[]");
  } catch (e) {
    return [];
  }
})();
const live = () => COLS.filter((c) => !c.deleted);
const colById = (id) => live().find((c) => c.id === id);
const statusOf = (b) => {
  const p = b.progress || 0;
  return p > 0.98 ? "done" : p > 0 || b.lastRead ? "reading" : "unread";
};
const AUTO = [
  ["@reading", "reading", "autoReading"],
  ["@unread", "unread", "autoUnread"],
  ["@done", "done", "autoDone"],
];
const autoCols = (all) => [
  { id: "@fav", name: t("autoFav"), auto: true, books: all.filter((b) => b.fav).map((b) => b.hash) },
  ...AUTO.map(([id, st, k]) => ({
    id,
    name: t(k),
    auto: true,
    books: all.filter((b) => statusOf(b) === st).map((b) => b.hash),
  })),
];
const newId = () =>
  [...crypto.getRandomValues(new Uint8Array(10))]
    .map((b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36])
    .join("");
let colT;
function saveCols() {
  localStorage.noveliaCols = JSON.stringify(COLS);
  clearTimeout(colT);
  colT = setTimeout(() => dav?.collections().catch(() => {}), 1500);
}
function touchCol(c) {
  c.updated = now();
  saveCols();
}
function makeCol(name, books = []) {
  const c = {
    id: newId(),
    name: name.trim().slice(0, 80) || t("colName"),
    books: [...books],
    created: now(),
    updated: now(),
    deleted: 0,
  };
  COLS.push(c);
  saveCols();
  return c;
}
function toggleIn(c, hash, on) {
  const has = c.books.includes(hash);
  if (on === has) return;
  c.books = on ? [...c.books, hash] : c.books.filter((h) => h !== hash);
  touchCol(c);
}

const jget = (k, d) => {
  try {
    return JSON.parse(localStorage[k] || "null") ?? d;
  } catch (e) {
    return d;
  }
};
let RACK = jget("noveliaRack", []);
const rackGet = (id) => RACK.find((x) => x.id === id);

const spMap = (k) => jget(k, {}),
  spSet = (k, id, v) => {
    const m = spMap(k);
    v ? (m[id] = v) : delete m[id];
    localStorage[k] = JSON.stringify(m);
  };
let rackT;
function saveRack() {
  localStorage.noveliaRack = JSON.stringify(RACK);
  clearTimeout(rackT);
  rackT = setTimeout(
    () =>
      dav
        ?.rack()
        .then((ch) => ch && rackRefresh())
        .catch(() => {}),
    1500,
  );
}
function rackItem(id, base) {
  let x = rackGet(id);
  if (!x) {
    x = {
      id,
      kind: "book",
      title: "",
      author: "",
      spine: 0,
      created: now(),
      updated: now(),
      deleted: 0,
      ...base,
    };
    RACK.push(x);
  }
  return x;
}
const spUrls = new Map();
async function spineUrl(id) {
  if (spUrls.has(id)) return spUrls.get(id);
  const b = spMap("noveliaSpineAt")[id] ? await getSp(id) : null;
  const u = b ? URL.createObjectURL(b) : null;
  spUrls.set(id, u);
  return u;
}
const dropUrl = (id) => {
  const u = spUrls.get(id);
  if (u) URL.revokeObjectURL(u);
  spUrls.delete(id);
};

const FACES = ["spine", "front", "back"],
  fkey = (id, f) => (f === "spine" ? id : id + "." + f);
async function setPhoto(id, f, blob, base) {
  const x = rackItem(id, base),
    k = fkey(id, f);
  Object.assign(x, base || {});
  x.deleted = 0;
  dropUrl(k);
  if (blob) {
    await putSp(k, blob);
    x[f] = now();
    spSet("noveliaSpineAt", k, x[f]);
  } else {
    await delSp(k);
    x[f] = 0;
    spSet("noveliaSpineAt", k, 0);
  }
  x.updated = now();
  saveRack();
}
const setSpine = (id, blob, base) => setPhoto(id, "spine", blob, base);

function rackList(all) {
  const out = all.map((b) => {
    const x = rackGet(b.hash),
      ok = x && !x.deleted;
    return {
      id: b.hash,
      kind: "book",
      title: b.title,
      author: b.author,
      at: b.added || 0,
      spine: ok ? x.spine : 0,
      pos: x?.pos || 0,
      front: 0,
      back: ok ? x.back || 0 : 0,
    };
  });
  RACK.filter((x) => x.kind === "paper" && !x.deleted).forEach((x) =>
    out.push({
      id: x.id,
      kind: "paper",
      title: x.title,
      author: x.author,
      at: (x.created || 0) * 1000,
      spine: x.spine,
      front: x.front || 0,
      back: x.back || 0,
      pos: x.pos || 0,
    }),
  );
  const k = localStorage.noveliaRackSort || "author",
    c = (a, b) => String(a || "").localeCompare(String(b || ""), LANG, { sensitivity: "base" });
  const last = (a) =>
    String(a || "")
      .trim()
      .split(/\s+/)
      .pop();
  const byAuthor = (a, b) => c(last(a.author), last(b.author)) || c(a.title, b.title);
  return out.sort(
    k === "custom"
      ? (a, b) => (a.pos || Infinity) - (b.pos || Infinity) || byAuthor(a, b)
      : k === "recent"
        ? (a, b) => b.at - a.at
        : k === "title"
          ? (a, b) => c(a.title, b.title)
          : byAuthor,
  );
}
const hn = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

const spW = (x, n) => Math.min(48, 24 + String(x.title).length * 0.45 + (n % 6));
function spineEl(x, big) {
  const d = document.createElement("button");
  d.type = "button";
  const n = hn(x.id),
    H = big ? 236 : 150 + (n % 44);
  d.className = "spine sp" + (n % 7);
  d.style.setProperty("--h", H + "px");
  d.style.setProperty("--w", Math.round(spW(x, n) * (big ? 1.4 : 1)) + "px");
  let w = "";
  for (const p of String(x.title || t("untitled")).split(/\s+/)) {
    if ((w + " " + p).trim().length > 24 && w) break;
    w = (w + " " + p).trim();
  }
  d.innerHTML = `<span>${esc(w)}</span>`;
  d.title = x.title + (x.author ? " — " + x.author : "");
  if (x.spine)
    spineUrl(x.id).then((u) => {
      if (!u) return;
      const i = new Image();
      i.onload = () => {
        d.classList.add("photo");
        d.style.backgroundImage = `url("${u}")`;
        d.style.setProperty(
          "--w",
          Math.round(Math.max(16, Math.min(110, (H * i.naturalWidth) / i.naturalHeight))) + "px",
        );
      };
      i.src = u;
    });
  if (!big) d.onclick = () => bookView(x);
  return d;
}

const resumeBook = (all) =>
  all.find((b) => (b.lastRead || (b.progress || 0) > 0) && (b.progress || 0) < 0.98);
const wgImg = new Map();
let wgT;
let nudgeBook = "",
  nudgeRead = false;
const nudgeOn = () => localStorage.noveliaNudge !== "0";
function nudge(ask) {
  const [sec, pages] = NoveliaStats.summary().today,
    b = nudgeBook.replace(/[\n|]/g, " ");
  window.NoveliaAndroid?.setNudge?.(
    nudgeOn(),
    sec >= 60 || pages > 0 || nudgeRead,
    t("nudges") + (b ? "\n" + t("nudgesB", { b }) : ""),
    ask,
  );
}
function widgetSync(all) {
  if (!window.NoveliaAndroid) return;
  clearTimeout(wgT);
  wgT = setTimeout(async () => {
    const items = rackList(all),
      plan = rackPlan(items, new Map(all.map((b) => [b.hash, b]))).slice(0, 120),
      out = [];
    if (DECO_ON) decoDefaults(items.length);
    const ds = DECO_ON ? decos().filter((d) => d.pos < FREE) : [];
    const bk = async (x) => {
      const n = hn(x.id),
        o = { t: x.title || t("untitled"), c: n % 7, h: 150 + (n % 44), w: Math.round(spW(x, n)) };
      if (x.spine) o.img = await wgPic("s" + x.id + x.spine, spineUrl(x.id), 200);
      return o;
    };
    let dj = 0,
      lean = 4;
    const putD = async (lim) => {
      for (; dj < ds.length && ds[dj].pos < lim; dj++) {
        const x = ds[dj],
          z = 0.86 * (x.size || 1);
        if (x.deco && DECO[x.deco]) {
          const [w, h] = DECO[x.deco];
          out.push({
            k: "d",
            w: Math.round(w * z),
            h: Math.round(h * z),
            sep: DECO_SEP.includes(x.deco),
            img: await wgPic(
              "d" + x.deco + z,
              "decor/" + x.deco + ".svg",
              Math.round(h * z * 2),
              true,
            ),
          });
        } else if (x.spine)
          out.push({
            k: "d",
            ph: !x.model,
            h: Math.round((x.model ? 134 : 96) * (x.size || 1)),
            img: await wgPic("p" + x.id + x.spine, spineUrl(x.id), 200, !!x.model),
          });
      }
    };
    for (const [j, p] of plan.entries()) {
      await putD(p.i);
      if (p.k === "lie")
        out.push({
          k: "l",
          bs: await Promise.all(
            p.xs.map(async (x) => ({ ...(await bk(x)), o: ((hn(x.id) % 5) - 2) * 4 })),
          ),
        });
      else if (p.k === "face") out.push({ k: "f", img: await wgPic("f" + p.cu, p.cu, 240) });
      else {
        const o = await bk(p.xs[0]),
          h = hn(p.xs[0].id);
        if (++lean >= 7 && h % 5 === 2 && plan[j + 1]?.k === "spine") {
          o.n = 7 + (h % 5);
          lean = 0;
        }
        out.push(o);
      }
    }
    if (plan.length < 120) await putD(Infinity);
    const b = resumeBook(all),
      w = NoveliaStats.widgets();
    nudgeBook = b?.title || "";
    nudgeRead = all.some((x) => x.lastRead >= new Date().setHours(0, 0, 0, 0));
    nudge(true);
    w.progress = b
      ? {
          k: t("resume"),
          t: b.title || t("untitled"),
          a: b.author || "",
          p: Math.min(1, b.progress || 0),
          s: pctS(Math.min(1, b.progress || 0)),
          h: b.hash,
          c: gIdx(b.hash),
          img: await wgPic("c" + b.hash + (b.coverUpdated || 0), coverUrl(b), 300),
        }
      : {};
    try {
      NoveliaAndroid.setShelf(JSON.stringify({ slots: out, label: t("rack") }));
      for (const k in w) NoveliaAndroid.setWidget?.(k, JSON.stringify(w[k]));
    } catch (e) {}
  }, 800);
}
function wgPic(key, src, H, png) {
  if (!wgImg.has(key))
    wgImg.set(
      key,
      Promise.resolve(src)
        .then(async (u) => {
          if (!u) return "";
          const i = await loadImg(u),
            c = document.createElement("canvas");
          c.height = H;
          c.width = Math.max(
            8,
            Math.min(H * 2, Math.round((i.naturalWidth * H) / i.naturalHeight)),
          );
          c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
          return c.toDataURL(png ? "image/png" : "image/jpeg", 0.8).split(",")[1];
        })
        .catch(() => ""),
    );
  return wgImg.get(key);
}

let FOLD = jget("noveliaFold", {});
function foldHead(sect, key, ...bodies) {
  const h = sect.querySelector("h3"),
    b = document.createElement("button");
  b.type = "button";
  b.className = "fold";
  b.innerHTML = ico("chev");
  const apply = (anim) => {
    const f = !!FOLD[key];
    sect.classList.toggle("folded", f);
    b.setAttribute("aria-expanded", String(!f));
    b.title = t(f ? "unfold" : "fold");
    b.setAttribute("aria-label", b.title + " : " + h.textContent);
    bodies.forEach((e) => e && (anim && window.slide ? slide(e, !f) : (e.hidden = f)));
  };
  b.onclick = () => {
    FOLD[key] = !FOLD[key];
    localStorage.noveliaFold = JSON.stringify(FOLD);
    apply(true);
  };
  h.onclick = b.onclick;
  h.classList.add("fh");
  sect.prepend(b);
  apply();
}
let shelf = null;
try {
  shelf = sessionStorage.noveliaShelf || null;
} catch (e) {}
const setShelf = (id) => {
  shelf = id;
  try {
    id ? (sessionStorage.noveliaShelf = id) : sessionStorage.removeItem("noveliaShelf");
  } catch (e) {}
  $("lib").scrollTop = 0;
  render();
};

const urls = new Map(),
  curCover = (b) => (b.coverCustom && b.customCover ? b.customCover : b.cover);
const coverUrl = (b) => {
  const bl = curCover(b);
  if (!bl) return null;
  const k = b.hash + ":" + (b.coverCustom ? b.coverUpdated : 0);
  if (!urls.has(k)) urls.set(k, URL.createObjectURL(bl));
  return urls.get(k);
};
const gIdx = (h) => parseInt(h.slice(0, 4), 16) % 6;
function coverEl(b) {
  const cv = document.createElement("div");
  cv.className = "cover g" + gIdx(b.hash);
  const u = coverUrl(b);
  if (u) {
    const i = document.createElement("img");
    i.src = u;
    i.alt = "";
    i.loading = "lazy";
    cv.append(i);
  } else cv.textContent = b.title;
  return cv;
}
const pctS = (p) => Math.round(p * 100) + (LANG === "fr" ? " %" : "%");
const progHtml = (p) =>
  `<div class="prog"><div class="tr"><i style="width:${Math.round(p * 100)}%"></i></div><span>${p > 0.98 ? t("finished") : pctS(p)}</span></div>`;

function longPress(el, fn) {
  let lp,
    at = 0;
  el.addEventListener(
    "touchstart",
    () => {
      el.classList.add("press");
      lp = setTimeout(() => {
        at = Date.now();
        el.classList.remove("press");
        navigator.vibrate?.(15);
        fn();
      }, 550);
    },
    { passive: true },
  );
  ["touchend", "touchmove", "touchcancel"].forEach((x) =>
    el.addEventListener(
      x,
      () => {
        clearTimeout(lp);
        el.classList.remove("press");
      },
      { passive: true },
    ),
  );
  el.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (Date.now() - at > 1200) fn();
  });
  return () => Date.now() - at < 800;
}
function card(b) {
  const c = document.createElement("div");
  c.className = "card";
  const p = b.progress || 0;
  c.append(coverEl(b));
  if (p > 0.98) c.insertAdjacentHTML("afterbegin", `<span class="badge">${t("finished")}</span>`);
  c.insertAdjacentHTML(
    "beforeend",
    `<button class="more" title="${t("bookOptions")}">${ico("dots")}</button><div class="t">${b.fav ? `<span class="fv" role="img" aria-label="${t("autoFav")}">★</span>` : ""}${esc(b.title)}</div><div class="a">${esc(b.author) || "&nbsp;"}</div>${b.reviewStars ? `<div class="rt" role="img" aria-label="${t("starsN", { n: b.reviewStars })}">${"★".repeat(b.reviewStars)}${"☆".repeat(5 - b.reviewStars)}</div>` : ""}${p > 0 && p <= 0.98 ? progHtml(p) : ""}`,
  );
  const pressed = longPress(c, () => bookMenu(b.hash));
  c.onclick = () => {
    if (pressed()) return;
    openBook(b.hash);
  };
  c.querySelector(".more").onclick = (e) => {
    e.stopPropagation();
    bookMenu(b.hash);
  };
  return c;
}
function colCard(c, all) {
  const d = document.createElement("div");
  d.className = "col" + (c.auto ? " auto" : "");
  if (c.auto) d.title = t("autoTip");
  const bs = c.books.map((h) => all.find((b) => b.hash === h)).filter(Boolean);
  const st = document.createElement("div");
  st.className = "stack";
  bs.slice(0, 3)
    .reverse()
    .forEach((b) => st.append(coverEl(b)));
  if (bs.length === 2) st.prepend(document.createElement("i"));
  if (!bs.length) st.innerHTML = ico("stack");
  d.append(st);
  d.insertAdjacentHTML(
    "beforeend",
    `<div class="t"></div><div class="a">${tn(bs.length, "books1", "booksN")}</div>`,
  );
  d.querySelector(".t").textContent = c.name;
  const pressed = longPress(d, () => colMenu(c.id));
  d.onclick = () => {
    if (!pressed()) setShelf(c.id);
  };
  return d;
}

function rackPreview(all) {
  const items = rackList(all),
    w = $("rackWrap");
  w.innerHTML = `<div class="sect"><h3>${t("rack")}</h3><div class="tools"><span>${tn(items.length, "books1", "booksN")}</span><button class="btn ghost" id="rkAll">${t("rackAll")}</button></div></div>`;
  const row = document.createElement("div");
  row.className = "plank";
  items.slice(0, 60).forEach((x) => row.append(spineEl(x)));
  const add = document.createElement("button");
  add.type = "button";
  add.className = "spine add";
  add.title = t("addPaperT");
  add.innerHTML = ico("plus");
  add.onclick = () => spineMenu(null);
  row.append(add);
  w.append(row);
  foldHead(w.firstElementChild, "rack", row);
  $("rkAll").onclick = openRack;
}

let LF = jget("noveliaLibFilter", { hide: [], cols: [], inCol: false });
const lfOn = () => LF.hide.length || LF.cols.length || LF.inCol;
function libHidden(b, col) {
  if (col && col.auto) return false;
  if (LF.hide.includes(statusOf(b))) return true;
  if (col) return false;
  return live().some((c) => c.books.includes(b.hash) && (LF.inCol || LF.cols.includes(c.id)));
}
function saveLF() {
  LF.cols = LF.cols.filter((id) => colById(id));
  localStorage.noveliaLibFilter = JSON.stringify(LF);
  fillFilt();
  render();
}
function fillFilt() {
  const L = $("fList");
  L.innerHTML = "";
  const item = (label, on, fn, sub) => {
    const d = document.createElement("div");
    d.className = "citem" + (on ? " on" : "");
    d.innerHTML = `<span class="ck">${ico("check")}</span><span class="tx"><b></b></span>${sub != null ? `<small>${sub}</small>` : ""}`;
    d.querySelector("b").textContent = label;
    d.onclick = fn;
    L.append(d);
  };
  const head = (k) => L.insertAdjacentHTML("beforeend", `<p class="kicker">${t(k)}</p>`);
  head("fShow");
  [
    ["unread", "fUnread"],
    ["reading", "fReading"],
    ["done", "fDone"],
  ].forEach(([s, k]) =>
    item(t(k), !LF.hide.includes(s), () => {
      LF.hide = LF.hide.includes(s) ? LF.hide.filter((x) => x !== s) : [...LF.hide, s];
      saveLF();
    }),
  );
  if (live().length) {
    head("fCols");
    item(t("fInCol"), LF.inCol, () => {
      LF.inCol = !LF.inCol;
      saveLF();
    });
    if (!LF.inCol)
      live()
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, LANG))
        .forEach((c) =>
          item(
            t("fHideCol", { t: c.name }),
            LF.cols.includes(c.id),
            () => {
              LF.cols = LF.cols.includes(c.id)
                ? LF.cols.filter((x) => x !== c.id)
                : [...LF.cols, c.id];
              saveLF();
            },
            c.books.length,
          ),
        );
  }
  $("fReset").disabled = !lfOn();
}
$("fReset").onclick = () => {
  LF = { hide: [], cols: [], inCol: false };
  saveLF();
};
async function render() {
  const all = (await allB()).sort((a, b) => (b.lastRead || b.added) - (a.lastRead || a.added)),
    q = $("q").value.trim().toLowerCase(),
    g = $("grid"),
    S2 = $("sect");
  NoveliaStats.setLib({
    n: all.length,
    done: all.filter((b) => (b.progress || 0) >= 0.98).length,
    added: all.length + RACK.filter((x) => x.kind === "paper" && !x.deleted).length,
    prog: all.length ? all.reduce((a, b) => a + Math.min(1, b.progress || 0), 0) / all.length : 0,
  });
  if (!cur) {
    NoveliaStats.fresh(msg);
    pres.n = all.length;
    presence();
  }
  widgetSync(all);
  let col =
    shelf &&
    (shelf[0] === "@"
      ? autoCols(all).find((c) => c.id === shelf && c.books.length)
      : colById(shelf));
  if (shelf && !col) {
    shelf = null;
    try {
      sessionStorage.removeItem("noveliaShelf");
    } catch (e) {}
  }
  const base = col ? col.books.map((h) => all.find((b) => b.hash === h)).filter(Boolean) : all;
  const vis = base.filter((b) => !libHidden(b, col)),
    nHid = base.length - vis.length,
    bs = (q ? vis.filter((b) => (b.title + " " + b.author).toLowerCase().includes(q)) : vis).sort(
      (a, b) => !!b.fav - !!a.fav,
    );
  const fbtn = `<button class="ib fbtn${lfOn() ? " on" : ""}" id="libF" title="${t("filters")}">${ico("filter")}${lfOn() ? "<i></i>" : ""}</button>`;
  g.innerHTML = "";
  $("hero").innerHTML = "";
  $("colsWrap").innerHTML = "";
  $("rackWrap").innerHTML = "";
  $("statsWrap").innerHTML = "";
  S2.innerHTML = "";
  S2.classList.remove("folded");
  g.hidden = false;
  $("sbox").style.display = all.length > 3 ? "flex" : "none";
  if (!all.length) {
    if (!q && RACK.some((x) => x.kind === "paper" && !x.deleted)) rackPreview(all);
    S2.style.display = "none";
    g.style.display = "block";
    g.innerHTML = `<div class="empty"><svg class="i"><use href="#i-book"/></svg><h2>${t("emptyLib")}</h2><p>${t("emptyLibTxt")}</p><p><label class="btn pri" for="file">${ico("plus")}${t("addBook")}</label></p></div>`;
    return;
  }
  S2.style.display = "flex";
  g.style.display = "grid";
  const count = base.length
    ? (bs.length === base.length ? "" : bs.length + " / ") + tn(base.length, "books1", "booksN")
    : "";
  if (col) {
    S2.innerHTML = `<div class="sh"><button class="ib" id="shBack" title="${t("allBooks")}">${ico("back")}</button><h3></h3></div><div class="tools"><span style="margin-right:6px">${count}</span>${col.auto ? "" : fbtn}${col.auto ? "" : `<button class="btn" id="shAdd">${ico("plus")}<span>${t("addToCol")}</span></button><button class="ib" id="shMenu" title="${t("options")}">${ico("dots")}</button>`}</div>`;
    S2.querySelector("h3").textContent = col.name;
    $("shBack").onclick = () => setShelf(null);
    if (!col.auto) {
      $("shAdd").onclick = () => pickBooks(col.id);
      $("shMenu").onclick = () => colMenu(col.id);
    }
    if (!base.length) {
      g.style.display = "block";
      g.innerHTML = `<div class="empty"><svg class="i"><use href="#i-stack"/></svg><h2>${t("colEmpty")}</h2><p>${t("colEmptyTxt")}</p><p><button class="btn pri" id="emptyAdd">${ico("plus")}${t("addToCol")}</button></p></div>`;
      $("emptyAdd").onclick = () => pickBooks(col.id);
      return;
    }
  } else {
    const last = !q && resumeBook(all);
    if (last) {
      const h = document.createElement("div");
      h.className = "hero";
      h.append(coverEl(last));
      h.insertAdjacentHTML(
        "beforeend",
        `<div class="meta"><div class="kicker">${t("resume")}</div><h2>${esc(last.title)}</h2><div class="by">${esc(last.author)}</div>${progHtml(last.progress || 0)}</div>`,
      );
      h.onclick = () => openBook(last.hash);
      $("hero").append(h);
    }
    if (!q && !NoveliaStats.off()) {
      const c = NoveliaStats.preview($("statsWrap"), openStats);
      foldHead(c.previousElementSibling, "stats", c);
    }
    const newCol = async () => {
      const name = await ask(t("newColQ"), "");
      if (name == null) return;
      const c = makeCol(name);
      msg(t("colCreated", { t: c.name }));
      setShelf(c.id);
      pickBooks(c.id);
    };
    const autos = autoCols(all).filter((c) => c.books.length);
    if (!q && (live().length || autos.length)) {
      const w = $("colsWrap");
      w.innerHTML = `<div class="sect"><h3>${t("collections")}</h3></div>`;
      const row = document.createElement("div");
      row.className = "cols";
      autos.forEach((c) => row.append(colCard(c, all)));
      live()
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, LANG))
        .forEach((c) => row.append(colCard(c, all)));
      const n = document.createElement("div");
      n.className = "col new";
      n.innerHTML = `<div class="stack">${ico("plus")}</div><div class="t">${t("newCol")}</div><div class="a">&nbsp;</div>`;
      n.onclick = newCol;
      row.append(n);
      w.append(row);
      foldHead(w.firstElementChild, "cols", row);
    }
    if (!q) rackPreview(all);
    S2.innerHTML = `<h3>${t("library")}</h3><div class="tools"><span>${count}</span>${fbtn}${live().length || autos.length ? "" : `<button class="btn ghost" id="shNew">${ico("stack")}<span>${t("newCol")}</span></button>`}</div>`;
    if ($("shNew")) $("shNew").onclick = newCol;
    foldHead(S2, "lib", g);
  }
  if ($("libF"))
    $("libF").onclick = () => {
      fillFilt();
      show("shFilt");
    };
  if (!bs.length)
    g.innerHTML = `<div class="hint" style="grid-column:1/-1">${t(nHid && !q ? "allHidden" : "noMatch")}</div>`;
  bs.forEach((b) => g.append(card(b)));
  if (nHid) {
    const h = document.createElement("div");
    h.className = "fhint";
    h.innerHTML = `<span>${tn(nHid, "hidden1", "hiddenN")}</span><button class="btn ghost" type="button">${t("showAll")}</button>`;
    h.querySelector("button").onclick = () => {
      fillFilt();
      show("shFilt");
    };
    g.append(h);
  }
}
$("q").oninput = () => render();

const DECO = {
  succ: [70, 100],
  snake: [60, 150],
  stack: [92, 96],
  bear: [80, 92],
  bunny: [64, 112],
  cat: [74, 80],
  lamp: [70, 128],
  globe: [74, 112],
  candle: [52, 100],
  hourglass: [56, 104],
  vase: [70, 134],
  cactus: [64, 120],
  mug: [70, 76],
  clock: [70, 84],
  owl: [64, 90],
  frame: [76, 96],
  bookend: [40, 124],
  brass: [48, 120],
  marble: [44, 98],
  divider: [22, 150],
};
const DECO_SEP = ["bookend", "brass", "marble", "divider"];

const FREE = 1e4,
  freeK = (p) => Math.floor((p - FREE) / 1000),
  freeX = (p) => ((p - FREE) % 1000) / 999,
  freePos = (k, fx) =>
    FREE +
    Math.min(40, Math.max(0, k)) * 1000 +
    Math.round(Math.min(0.97, Math.max(0.03, fx)) * 999);
const DECO_K = ["succ", "bear", "snake", "stack", "bunny", "cat"],
  DECO_GAP = [6, 9, 5, 8, 7, 10];
let DECO_ON = localStorage.noveliaRackDeco !== "0",
  rkSel = null;
const decos = () =>
  RACK.filter((x) => x.kind === "deco" && !x.deleted).sort((a, b) => a.pos - b.pos);

function decoDefaults(n) {
  if (RACK.some((x) => x.kind === "deco")) return;
  let g = DECO_GAP[0],
    k = 0;
  const add = (pos) => {
    RACK.push({
      id: "decodef" + k,
      kind: "deco",
      deco: DECO_K[k % DECO_K.length],
      pos,
      size: 1,
      title: "",
      spine: 0,
      model: 0,
      created: 1,
      updated: 1,
      deleted: 0,
    });
    k++;
  };
  while (g <= n && k < 12) {
    add(g - 0.5);
    g += DECO_GAP[k % DECO_GAP.length];
  }
  for (let j = 0; n < 12 && j < 3; j++) add(n + 0.5 + j);
  saveRack();
}
function decoEl(x) {
  const d = document.createElement("div");
  d.className = "slot deco" + (DECO_SEP.includes(x.deco) ? " sep" : "");
  d.dataset.id = x.id;
  const z = 0.86 * (x.size || 1);
  if (x.pos >= FREE) {
    d.classList.add("free");
    d.style.left = freeX(x.pos) * 100 + "%";
  } else d.dataset.p = x.pos;
  if (x.deco && DECO[x.deco]) {
    const [w, h] = DECO[x.deco];
    d.innerHTML = `<img src="decor/${x.deco}.svg" width="${Math.round(w * z)}" height="${Math.round(h * z)}" alt="" draggable="false">`;
  } else {
    d.classList.add(x.model ? "m3" : "ph");
    const i = new Image();
    i.alt = "";
    i.draggable = false;
    i.style.height = Math.round((x.model ? 134 : 96) * (x.size || 1)) + "px";
    if (x.spine)
      spineUrl(x.id).then((u) => {
        if (u) i.src = u;
      });
    d.append(i);
    d.title = x.title || "";
  }
  if (rkSel === x.id) d.classList.add("sel");
  rkDrag(
    d,
    dropAt,
    (tg) => setDeco(x.id, { pos: tg.pos }),
    () => decoSel(rkSel === x.id ? null : x.id),
  );
  return d;
}
const RKDB = $("rkDB");

const pOf = (e) => +e.dataset.p;
function between(a, b) {
  const pa = a ? pOf(a) : b ? pOf(b) - 1 : 0,
    pb = b ? pOf(b) : pa + 1;
  return (pa + pb) / 2;
}
const rkEls = (self) => [...$("rkCase").children].filter((e) => e !== self && e.dataset.p != null);
function setDeco(id, patch) {
  const x = rackGet(id);
  if (!x) return;
  Object.assign(x, patch, { updated: now() });
  saveRack();
  renderRack();
}
function decoStep(id, dir) {
  const all = [...$("rkCase").children].filter((e) => e.dataset.p != null),
    k = all.findIndex((e) => e.dataset.id === id);
  if (k < 0) return;
  const rest = all.filter((_, j) => j !== k),
    t = Math.max(0, Math.min(rest.length, k + dir));
  if (t === k && dir) return;
  setDeco(id, { pos: between(rest[t - 1], rest[t]) });
}

function dropAt(cx, cy, self) {
  for (const row of $("rkCase").querySelectorAll(".srow")) {
    const r = row.getBoundingClientRect();
    if (cy >= r.top && cy <= r.bottom)
      return {
        pos: freePos(+row.dataset.k, (cx - r.left) / r.width),
        x: Math.max(r.left + 4, Math.min(r.right - 4, cx)),
        r,
      };
  }
  const els = rkEls(self);
  let best = null,
    bd = 1e9;
  els.forEach((e, j) => {
    const r = e.getBoundingClientRect(),
      dy = cy < r.top ? r.top - cy : cy > r.bottom ? cy - r.bottom : 0,
      dx = cx < r.left ? r.left - cx : cx > r.right ? cx - r.right : 0,
      dd = dy * 4 + dx;
    if (dd < bd) {
      bd = dd;
      best = { j, r, after: cx > r.left + r.width / 2 };
    }
  });
  if (!best) return null;
  const j = best.after ? best.j + 1 : best.j;
  return {
    pos: between(els[j - 1], els[j]),
    x: best.after ? best.r.right + 1 : best.r.left - 2,
    r: best.r,
  };
}
function decoSel(id) {
  rkSel = id;
  document.querySelectorAll("#rkCase .deco.sel").forEach((e) => e.classList.remove("sel"));
  if (id) $("rkCase").querySelector(`.deco[data-id="${id}"]`)?.classList.add("sel");
  decoBar();
}
function rkDrag(d, find, drop, tap) {
  let armed = false;
  d.oncontextmenu = (e) => e.preventDefault();
  d.addEventListener(
    "touchmove",
    (e) => {
      if (armed) e.preventDefault();
    },
    { passive: false },
  );
  d.onpointerdown = (e) => {
    if (e.button) return;
    const touch = e.pointerType === "touch",
      x0 = e.clientX,
      y0 = e.clientY,
      line = $("rkDrop"),
      rk = $("rack"),
      st0 = rk.scrollTop,
      maxS = rk.scrollHeight - rk.clientHeight;
    let moved = false,
      tg = null,
      hold = 0,
      cx = x0,
      cy = y0,
      raf = 0;
    armed = !touch;
    if (touch)
      hold = setTimeout(() => {
        armed = true;
        d.classList.add("lift");
        navigator.vibrate?.(8);
      }, 300);
    else e.preventDefault();
    d.setPointerCapture(e.pointerId);
    const stop = () => {
      clearTimeout(hold);
      cancelAnimationFrame(raf);
      armed = false;
      d.classList.remove("lift");
      d.onpointermove = d.onpointerup = d.onpointercancel = null;
      line.hidden = true;
    };
    const place = () => {
      d.style.transform = `translate(${cx - x0}px,${cy - y0 + rk.scrollTop - st0}px)`;
      tg = find(cx, cy, d);
      line.hidden = !tg;
      if (tg)
        Object.assign(line.style, {
          left: tg.x + "px",
          top: tg.r.top + "px",
          height: tg.r.height + "px",
        });
    };

    const edge = () => {
      const v = cy > innerHeight - 70 ? 12 : cy < 150 ? -12 : 0;
      raf = 0;
      if (!v || !moved) return;
      const t = rk.scrollTop;
      rk.scrollTop = Math.max(0, Math.min(maxS, t + v));
      if (rk.scrollTop === t) return;
      place();
      raf = requestAnimationFrame(edge);
    };
    d.onpointermove = (ev) => {
      cx = ev.clientX;
      cy = ev.clientY;
      if (!moved && Math.hypot(cx - x0, cy - y0) < 6) return;
      if (!armed) {
        stop();
        return;
      }
      moved = true;
      d.classList.add("drag");
      RKDB.hidden = true;
      place();
      raf ||= requestAnimationFrame(edge);
    };
    d.onpointerup = () => {
      const m = moved;
      stop();
      if (!m) return tap?.();
      const eat = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      addEventListener("click", eat, true);
      setTimeout(() => removeEventListener("click", eat, true), 80);
      d.style.transform = "";
      rkSel = null;
      tg ? drop(tg) : renderRack();
    };
    d.onpointercancel = () => {
      const m = moved;
      stop();
      if (m) {
        d.style.transform = "";
        renderRack();
      }
    };
  };
}
function bookAt(cx, cy, self) {
  let best = null,
    bd = 1e9;
  $("rkCase")
    .querySelectorAll("[data-i]")
    .forEach((e) => {
      if (e === self) return;
      const r = e.getBoundingClientRect(),
        dy = cy < r.top ? r.top - cy : cy > r.bottom ? cy - r.bottom : 0,
        dx = cx < r.left ? r.left - cx : cx > r.right ? cx - r.right : 0,
        dd = dy * 4 + dx;
      if (dd < bd) {
        bd = dd;
        best = { e, r, after: cx > r.left + r.width / 2 };
      }
    });
  return (
    best && {
      j: +best.e.dataset.i + (best.after ? 1 : 0),
      x: best.after ? best.r.right + 1 : best.r.left - 2,
      r: best.r,
    }
  );
}
function rackMove(items, from, to) {
  const list = items.slice(),
    [m] = list.splice(from, 1);
  list.splice(to > from ? to - 1 : to, 0, m);
  const k = list.indexOf(m);
  if (k === from) return renderRack();
  const pos = (x) => (localStorage.noveliaRackSort === "custom" && rackGet(x.id)?.pos) || 0,
    set = (x, p) => {
      const r = rackItem(x.id, { kind: x.kind, title: x.title, author: x.author });
      if (r.pos !== p) Object.assign(r, { pos: p, updated: now() });
    },
    a = k ? pos(list[k - 1]) : 0,
    b = k < list.length - 1 ? pos(list[k + 1]) : a + 2048,
    p = (a + b) / 2;
  if (list.every((x) => x === m || pos(x)) && p > a && p < b) set(m, p);
  else list.forEach((x, j) => set(x, (j + 1) * 1024));
  localStorage.noveliaRackSort = "custom";
  saveRack();
  renderRack();
}
const bookDrag = (el, i, items) => {
  el.dataset.i = i;
  rkDrag(el, bookAt, (tg) => rackMove(items, i, tg.j));
};
addEventListener("pointerdown", (e) => {
  if (rkSel && !e.target.closest("#rkCase .deco,#rkDB")) decoSel(null);
});

function decoBar() {
  const bar = RKDB;
  $("rkCase").append(bar);
  const el = rkSel && $("rkCase").querySelector(`.deco[data-id="${rkSel}"]`);
  bar.hidden = !el;
  if (!el) return;
  bar.querySelector("[data-a=v]").hidden = !rackGet(rkSel)?.model;
  const c = $("rkCase"),
    r = el.getBoundingClientRect(),
    cr = c.getBoundingClientRect();
  bar.style.left =
    Math.max(
      4,
      Math.min(
        cr.width - bar.offsetWidth - 4,
        r.left - cr.left + r.width / 2 - bar.offsetWidth / 2,
      ),
    ) + "px";
  const top = r.top - cr.top - bar.offsetHeight - 8;
  bar.style.top = (top > 4 ? top : r.bottom - cr.top + 30) + "px";
}
$("rkDB").onclick = (e) => {
  const b = e.target.closest("button"),
    x = rkSel && rackGet(rkSel);
  if (!b || !x) return;
  const a = b.dataset.a;
  if (a === "v") modelView(x);
  else if ((a === "l" || a === "r") && x.pos >= FREE)
    setDeco(x.id, { pos: freePos(freeK(x.pos), freeX(x.pos) + (a === "l" ? -0.06 : 0.06)) });
  else if (a === "l" || a === "r") decoStep(x.id, a === "l" ? -1 : 1);
  else if (a === "s" || a === "b")
    setDeco(x.id, {
      size:
        Math.round(Math.max(0.5, Math.min(2, (x.size || 1) + (a === "b" ? 0.15 : -0.15))) * 100) /
        100,
    });
  else if (a === "x") {
    rkSel = null;
    setDeco(x.id, { deleted: 1 });
  }
};

const newDecoPos = () => Math.min(0, ...decos().map((d) => d.pos)) - 0.5;
async function addDeco(id, base, img) {
  if (img) await setPhoto(id, "spine", img, base);
  else {
    const x = rackItem(id, base);
    Object.assign(x, base, { deleted: 0, updated: now() });
    saveRack();
  }
  show(null);
  DECO_ON = true;
  localStorage.noveliaRackDeco = "1";
  rkSel = id;
  await renderRack();
  $("rack").scrollTop = 0;
}
$("rkDecoAdd").onclick = () => {
  const fill = (g, ks) => {
    g.innerHTML = "";
    ks.forEach((k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.title = b.ariaLabel = t("dk_" + k);
      b.innerHTML = `<img src="decor/${k}.svg" alt="">`;
      b.onclick = () =>
        addDeco(newId(), {
          kind: "deco",
          deco: k,
          pos: newDecoPos(),
          size: 1,
          title: "",
          model: 0,
        });
      g.append(b);
    });
  };
  fill(
    $("dkGrid"),
    Object.keys(DECO).filter((k) => !DECO_SEP.includes(k)),
  );
  fill($("dkSep"), DECO_SEP);
  dkHide();
  show("shDeco");
};
const dkHide = () => {
  $("dkHide").textContent = t(DECO_ON ? "decoHide" : "decoShow");
};
$("dkHide").onclick = () => {
  DECO_ON = !DECO_ON;
  localStorage.noveliaRackDeco = DECO_ON ? "1" : "0";
  dkHide();
  renderRack();
};
$("dkPhoto").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    await addDeco(
      newId(),
      {
        kind: "deco",
        deco: "",
        pos: newDecoPos(),
        size: 1,
        model: 0,
        title: f.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 120),
      },
      await fileToCover(f),
    );
  } catch (x) {
    msg(t("badImage"));
  }
};
$("dk3d").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  if (f.size > 20 * 1048576) return msg(t("modelBig"));
  try {
    const buf = await f.arrayBuffer(),
      png = await NoveliaGLB.snapshot(await NoveliaGLB.parse(buf), 512),
      id = newId(),
      ts = now();
    await putSp(id + ".glb", new Blob([buf], { type: "model/gltf-binary" }));
    spSet("noveliaModelAt", id, ts);
    await addDeco(
      id,
      {
        kind: "deco",
        deco: "",
        pos: newDecoPos(),
        size: 1,
        model: ts,
        title: f.name.replace(/\.glb$/i, "").slice(0, 120),
      },
      png,
    );
  } catch (x) {
    console.error(x);
    msg(t("badModel"));
  }
};

let m3v = null,
  m3raf = 0;
async function getModel(x) {
  if (spMap("noveliaModelAt")[x.id] === x.model) return getSp(x.id + ".glb");
  const b = dav?.model && (await dav.model(x.id).catch(() => null));
  if (b) {
    await putSp(x.id + ".glb", b);
    spSet("noveliaModelAt", x.id, x.model);
    spSet("noveliaModelSent", x.id, x.model);
  }
  return b;
}
async function modelView(x) {
  const b = await getModel(x);
  if (!b) return msg(t("noModel"));
  let sc;
  try {
    sc = await NoveliaGLB.parse(await b.arrayBuffer());
  } catch (e) {
    return msg(t("badModel"));
  }
  $("m3T").textContent = x.title || t("model3d");
  $("m3").hidden = false;
  const cv = $("m3c"),
    s = Math.min(innerWidth - 40, innerHeight * 0.62, 620),
    dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = cv.style.height = s + "px";
  cv.width = cv.height = Math.round(s * dpr);
  m3v?.dispose();
  try {
    m3v = NoveliaGLB.view(cv, sc);
  } catch (e) {
    $("m3").hidden = true;
    return msg(t("badModel"));
  }
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  cancelAnimationFrame(m3raf);
  const loop = () => {
    if ($("m3").hidden) return;
    if (!m3v.drag && !still) m3v.yaw += 0.006;
    m3v.draw();
    m3raf = requestAnimationFrame(loop);
  };
  loop();
}
function m3close() {
  $("m3").hidden = true;
  cancelAnimationFrame(m3raf);
  m3v?.dispose();
  m3v = null;
}
$("m3").onclick = (e) => {
  if (e.target === $("m3") || e.target.closest("#m3X")) m3close();
};
(() => {
  const cv = $("m3c");
  let x0 = null,
    y0 = 0,
    a0 = 0,
    p0 = 0;
  cv.addEventListener("pointerdown", (e) => {
    if (!m3v) return;
    e.preventDefault();
    x0 = e.clientX;
    y0 = e.clientY;
    a0 = m3v.yaw;
    p0 = m3v.pitch;
    m3v.drag = true;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    if (x0 == null || !m3v) return;
    m3v.yaw = a0 + (e.clientX - x0) * 0.01;
    m3v.pitch = Math.max(-1.2, Math.min(1.2, p0 + (e.clientY - y0) * 0.01));
  });
  const up = () => {
    x0 = null;
    if (m3v) m3v.drag = false;
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
})();

const SPH = (x) => 150 + (hn(x.id) % 44);
function faceEl(x, u) {
  const d = document.createElement("button");
  d.type = "button";
  d.className = "face";
  d.title = x.title + (x.author ? " — " + x.author : "");
  const i = new Image();
  i.src = u;
  i.alt = "";
  i.draggable = false;
  d.append(i);
  d.onclick = () => bookView(x);
  return d;
}
function lieEl(list) {
  const d = document.createElement("div");
  d.className = "slot lie";
  list.forEach((x, k) => {
    const sp = spineEl(x),
      L = Math.round(SPH(x) * 0.78),
      b = document.createElement("div");
    b.className = "lb";
    b.style.setProperty("--L", L + "px");
    b.style.setProperty("--o", ((hn(x.id) % 5) - 2) * 4 + "px");
    b.append(sp);
    d.prepend(b);
  });
  return d;
}
function rackPlan(items, byH) {
  const out = [];
  let sinceFace = 3,
    sinceLie = 4,
    i = 0;
  while (i < items.length) {
    const x = items[i],
      h = hn(x.id),
      b = x.kind === "book" && byH.get(x.id),
      cu = b && coverUrl(b);
    if (cu && sinceFace >= 6 && h % 3 === 0) {
      out.push({ k: "face", i, xs: [x], cu });
      sinceFace = 0;
      i++;
    } else if (sinceLie >= 8 && items.length - i >= 3 && h % 4 === 1) {
      const k = 2 + (h % 2);
      out.push({ k: "lie", i, xs: items.slice(i, i + k) });
      sinceLie = 0;
      i += k;
      continue;
    } else {
      out.push({ k: "spine", i, xs: [x] });
      i++;
    }
    sinceFace++;
    sinceLie++;
  }
  return out;
}
async function renderRack() {
  const all = await allB(),
    items = rackList(all),
    c = $("rkCase");
  c.innerHTML = "";
  $("rkCount").textContent = tn(items.length, "books1", "booksN");
  c.append(RKDB);
  if (DECO_ON) decoDefaults(items.length);
  const all_ = DECO_ON ? decos() : [],
    ds = all_.filter((d) => d.pos < FREE),
    fr = all_.filter((d) => d.pos >= FREE);
  let dj = 0;
  const putD = (lim) => {
    while (dj < ds.length && ds[dj].pos < lim) c.append(decoEl(ds[dj++]));
  };
  document
    .querySelectorAll("#rkSort button")
    .forEach((b) =>
      b.classList.toggle("on", b.dataset.s === (localStorage.noveliaRackSort || "author")),
    );
  const byH = new Map(all.map((b) => [b.hash, b]));
  for (const p of rackPlan(items, byH)) {
    putD(p.i);
    if (p.k === "lie") {
      const l = lieEl(p.xs);
      l.dataset.p = p.i;
      [...l.children].reverse().forEach((e, k) => bookDrag(e, p.i + k, items));
      c.append(l);
      continue;
    }
    const s = document.createElement("div");
    s.className = "slot";
    s.dataset.p = p.i;
    s.append(p.k === "face" ? faceEl(p.xs[0], p.cu) : spineEl(p.xs[0]));
    bookDrag(s.firstChild, p.i, items);
    c.append(s);
  }
  putD(items.length - 0.25);
  const s = document.createElement("div");
  s.className = "slot";
  s.dataset.p = items.length - 0.25;
  const add = document.createElement("button");
  add.type = "button";
  add.className = "spine add";
  add.title = t("addPaperT");
  add.innerHTML = ico("plus");
  add.onclick = () => spineMenu(null);
  s.append(add);
  c.append(s);
  putD(Infinity);

  const tops = new Set([...c.children].filter((e) => e !== RKDB).map((e) => e.offsetTop)),
    min = innerWidth < 560 ? 4 : 3,
    nk = Math.max(min - tops.size, 1, ...fr.map((d) => freeK(d.pos) + 1));
  for (let k = 0; k < nk; k++) {
    const row = document.createElement("div");
    row.className = "slot srow";
    row.dataset.k = k;
    fr.filter((d) => freeK(d.pos) === k).forEach((d) => row.append(decoEl(d)));
    c.append(row);
  }
  requestAnimationFrame(decoBar);
  widgetSync(all);
}

let b3x = null,
  b3a = 0;
async function bookView(x) {
  b3x = x;
  const b = x.kind === "book" && (await getB(x.id)),
    su = x.spine ? await spineUrl(x.id) : null,
    cu = b ? coverUrl(b) : x.front ? await spineUrl(fkey(x.id, "front")) : null,
    bu = x.back ? await spineUrl(fkey(x.id, "back")) : null;
  const H = Math.round(Math.min(innerHeight * 0.46, 360)),
    ld = (u) => (u ? loadImg(u).catch(() => null) : null),
    [ci, si] = await Promise.all([ld(cu), ld(su)]);
  const W = Math.round(
      H * (ci ? Math.max(0.5, Math.min(0.85, ci.naturalWidth / ci.naturalHeight)) : 0.66),
    ),
    T = Math.round(
      si
        ? Math.max(H * 0.07, Math.min(H * 0.22, (H * si.naturalWidth) / si.naturalHeight))
        : Math.min(H * 0.18, H * 0.07 + String(x.title).length * 0.5),
    );
  const e = $("b3"),
    n = hn(x.id);
  e.style.cssText = `--W:${W}px;--H:${H}px;--T:${T}px`;
  e.className = "b3";
  const front = ci
    ? `<img src="${cu}" alt="${esc(x.title || t("untitled"))}">`
    : `<div class="gen sp${n % 7}"><b>${esc(x.title || t("untitled"))}</b><i>${esc(x.author)}</i></div>`;
  const sp = spineEl(x, true);
  sp.removeAttribute("style");
  sp.disabled = true;
  e.innerHTML = `<div class="fc f">${front}</div><div class="fc bk sp${n % 7}"${bu ? ` style="background:url('${bu}') center/cover"` : ""}></div><div class="fc s"></div><div class="fc e"></div><div class="fc tp"></div><div class="fc bt"></div>`;
  e.querySelector(".s").append(sp);
  $("b3T").textContent = x.title || t("untitled");
  $("b3A").textContent = [
    x.author,
    t(x.kind === "book" ? "kindBook" : "kindPaper"),
    b && b.progress > 0 ? pctS(b.progress) : "",
  ]
    .filter(Boolean)
    .join(" · ");
  $("b3Open").hidden = x.kind !== "book";
  $("bk3").hidden = false;
  b3a = 90;
  b3turn(false);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      b3a = -24;
      b3turn(true);
    }),
  );
}
function b3turn(anim) {
  const e = $("b3");
  e.style.transition = anim && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "" : "none";
  e.style.transform = `rotateX(4deg) rotateY(${b3a}deg)`;
}
function b3close() {
  if ($("bk3").hidden) return;
  b3a = 90;
  b3turn(true);
  $("bk3").classList.add("out");
  setTimeout(() => {
    $("bk3").hidden = true;
    $("bk3").classList.remove("out");
  }, 380);
}
$("bk3").onclick = (e) => {
  if (e.target === $("bk3") || e.target.closest("#b3X")) b3close();
};
$("b3Open").onclick = () => {
  const x = b3x;
  $("bk3").hidden = true;
  openBook(x.id);
};
$("b3Edit").onclick = () => {
  $("bk3").hidden = true;
  spineMenu(b3x.id);
};

(() => {
  let x0 = null,
    a0 = 0,
    raf = 0;
  const sc = $("b3s");
  sc.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    x0 = e.clientX;
    a0 = b3a;
    sc.setPointerCapture(e.pointerId);
    $("b3").style.transition = "none";
  });
  sc.addEventListener("pointermove", (e) => {
    if (x0 == null) return;
    b3a = Math.max(-180, Math.min(180, a0 + (e.clientX - x0) * 0.6));
    raf ||= requestAnimationFrame(() => {
      raf = 0;
      $("b3").style.transform = `rotateX(4deg) rotateY(${b3a}deg)`;
    });
  });
  const up = () => {
    if (x0 == null) return;
    x0 = null;
    cancelAnimationFrame(raf);
    raf = 0;
    if (Math.abs(b3a) > 100) b3a = b3a > 0 ? 180 : -180;
    else if (Math.abs(b3a) < 70) b3a = -24;
    b3turn(true);
  };
  sc.addEventListener("pointerup", up);
  sc.addEventListener("pointercancel", up);
})();
function openStats() {
  $("stats").hidden = false;
  $("stTitle").textContent = NoveliaStats.tx("title");
  NoveliaStats.page($("stBody"));
}
$("stBack").onclick = () => {
  $("stats").hidden = true;
  render();
};
function openRack() {
  $("rack").hidden = false;
  renderRack();
}
const rackRefresh = () => {
  render();
  if (!$("rack").hidden) renderRack();
  if ($("shSpine").classList.contains("on")) spineFill();
};
$("rkBack").onclick = () => {
  $("rack").hidden = true;
  render();
};
let rkRz;
addEventListener("resize", () => {
  clearTimeout(rkRz);
  rkRz = setTimeout(() => {
    if (!$("rack").hidden) renderRack();
  }, 200);
});
$("rkAdd").onclick = () => spineMenu(null);
document.querySelectorAll("#rkSort button").forEach(
  (b) =>
    (b.onclick = () => {
      localStorage.noveliaRackSort = b.dataset.s;
      renderRack();
    }),
);

let spId = null,
  spNew = null;
async function spineFill() {
  const all = await allB(),
    b = spId && all.find((x) => x.hash === spId),
    x = spId && rackGet(spId);
  const it = b
    ? {
        id: b.hash,
        kind: "book",
        title: b.title,
        author: b.author,
        spine: x && !x.deleted ? x.spine : 0,
      }
    : x
      ? { ...x }
      : {
          id: "new",
          kind: "paper",
          title: $("spTitle").value,
          author: $("spAuthor").value,
          spine: 0,
        };
  $("spT").textContent = spId ? it.title || t("untitled") : t("addPaperT");
  $("spKind").textContent = t(it.kind === "book" ? "kindBook" : "kindPaper");
  $("spTitle").value = it.title || "";
  $("spAuthor").value = it.author || "";
  $("spTitle").disabled = $("spAuthor").disabled = it.kind === "book";
  const pv = $("spPrev");
  pv.innerHTML = "";
  const el = spineEl(it, true);
  if (!spId && spNew && spNew.blob) {
    const u = URL.createObjectURL(spNew.blob);
    el.classList.add("photo");
    el.style.backgroundImage = `url("${u}")`;
    const i = new Image();
    i.onload = () =>
      el.style.setProperty(
        "--w",
        Math.round(Math.min(150, (236 * i.naturalWidth) / i.naturalHeight)) + "px",
      );
    i.src = u;
  }
  pv.append(el);
  const hasPh = spId ? !!it.spine : !!(spNew && spNew.blob);
  $("spPh").hidden = !hasPh;
  $("spOpen").hidden = it.kind !== "book";
  $("spDel").hidden = !(spId && it.kind === "paper");
  $("spSave").hidden = !!spId;
  if (b) fillSpRate(b.reviewStars, b.reviewText);
  else if (x) fillSpRate(x.stars || 0, x.review || "");
  else fillSpRate(spNew?.stars || 0, spNew?.review || "");

  for (const tl of document.querySelectorAll("#spFaces .fc-t")) {
    const fc = tl.dataset.f,
      im = tl.querySelector(".fc-im");
    tl.hidden = fc === "front" && it.kind === "book";
    const bl = spId ? (x && x[fc] ? await getSp(fkey(spId, fc)) : null) : spNew && spNew[fc];
    if (tl._u) URL.revokeObjectURL(tl._u);
    tl._u = bl ? URL.createObjectURL(bl) : null;
    im.style.backgroundImage = tl._u ? `url("${tl._u}")` : "";
    im.classList.toggle("has", !!bl);
    tl.querySelector("[data-a=del]").hidden = !bl;
  }
}
function spineMenu(id) {
  spId = id;
  spNew = id ? null : { blob: null };
  if (!id) {
    $("spTitle").value = "";
    $("spAuthor").value = "";
  }
  spineFill();
  show("shSpine");
  if (!id) setTimeout(() => $("spTitle").focus(), 300);
}

async function spineBlob(file, turn) {
  const u = URL.createObjectURL(file);
  try {
    const im = await loadImg(u);
    let w = im.naturalWidth,
      h = im.naturalHeight;
    const rot = turn ?? w > h;
    const c = document.createElement("canvas"),
      k = Math.min(1, 1400 / Math.max(w, h), rot ? 360 / h : 360 / w),
      W = Math.round(w * k),
      H = Math.round(h * k);
    c.width = rot ? H : W;
    c.height = rot ? W : H;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    if (rot) {
      g.translate(c.width, 0);
      g.rotate(Math.PI / 2);
    }
    g.drawImage(im, 0, 0, W, H);
    return await new Promise((ok, ko) =>
      c.toBlob((b) => (b ? ok(b) : ko(new Error("img"))), "image/jpeg", 0.86),
    );
  } finally {
    URL.revokeObjectURL(u);
  }
}
const paperBase = () => ({
  kind: "paper",
  title: $("spTitle").value.trim().slice(0, 300),
  author: $("spAuthor").value.trim().slice(0, 200),
});

let phFace = "spine";
async function faceBlob(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = await loadImg(u);
    return await toBlob(im, 900, 1350);
  } finally {
    URL.revokeObjectURL(u);
  }
}
async function photoUse(src) {
  if (phFace === "spine") return spineUse(src);
  let bl;
  try {
    bl = await faceBlob(src);
  } catch (x) {
    msg(t("badImage"));
    return;
  }
  if (!spId) {
    spNew[phFace] = bl;
    spineFill();
    return;
  }
  const b = (await allB()).find((x) => x.hash === spId);
  await setPhoto(spId, phFace, bl, b ? { kind: "book", title: b.title, author: b.author } : {});
  msg(t("photoSaved"));
  rackRefresh();
}
async function spineUse(src) {
  let bl;
  try {
    bl = await spineBlob(src);
  } catch (x) {
    msg(t("badImage"));
    return;
  }
  if (!spId) {
    spNew.blob = bl;
    spineFill();
    return;
  }
  const b = (await allB()).find((x) => x.hash === spId);
  await setSpine(spId, bl, b ? { kind: "book", title: b.title, author: b.author } : {});
  msg(t("spineSet"));
  rackRefresh();
}
function spinePicked(e) {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) cropOpen(f);
}
$("spCam").onchange = spinePicked;
$("spFile").onchange = spinePicked;

let camS = null;
function camLayout() {
  const v = $("camV"),
    f = $("camF"),
    H = v.clientHeight,
    h = Math.round(Math.min(H * 0.66, H - 250)),
    cv = phFace !== "spine",
    w = cv
      ? Math.min(Math.round(h * 0.68), v.clientWidth - 40)
      : Math.max(28, Math.round((h * $("camW").value) / 100));
  $("camW").parentElement.style.display = cv ? "none" : "";
  $("camHint").textContent = t(cv ? (phFace === "front" ? "camFront" : "camBack") : "camHint");
  f.style.height = h + "px";
  f.style.width = w + "px";
  f.style.top = Math.round(Math.max(70, (H - 150 - h) / 2 + 30)) + "px";
}
function camStop() {
  camS?.getTracks().forEach((k) => k.stop());
  camS = null;
  $("camV").srcObject = null;
  $("cam").hidden = true;
}
async function camOpen() {
  if (!navigator.mediaDevices?.getUserMedia) {
    $("spCam").click();
    return;
  }
  try {
    camS = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    });
  } catch (e) {
    msg(t("camNo"));
    $("spFile").click();
    return;
  }
  const v = $("camV");
  v.srcObject = camS;
  $("cam").hidden = false;
  camLayout();
  try {
    await v.play();
  } catch (e) {}
}
$("spShoot").onclick = () => {
  phFace = "spine";
  camOpen();
};
$("spFile").addEventListener("click", () => {
  phFace = "spine";
});
$("spCam").addEventListener("click", () => {
  phFace = "spine";
});
document.querySelectorAll("#spFaces .fc-t").forEach(
  (tl) =>
    (tl.onclick = async (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a,
        fc = tl.dataset.f;
      phFace = fc;
      if (a === "del") {
        if (!spId) {
          spNew[fc] = null;
          spineFill();
          return;
        }
        await setPhoto(spId, fc, null);
        rackRefresh();
        return;
      }
      if (a === "imp") $("faceFile").click();
      else camOpen();
    }),
);
$("faceFile").onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) cropOpen(f);
};
$("camX").onclick = camStop;
$("camW").oninput = camLayout;
$("camImp").onclick = () => {
  camStop();
  $("spFile").click();
};
$("camGo").onclick = async () => {
  const v = $("camV"),
    vw = v.videoWidth,
    vh = v.videoHeight;
  if (!vw) return;

  const W = v.clientWidth,
    H = v.clientHeight,
    k = Math.max(W / vw, H / vh),
    ox = (W - vw * k) / 2,
    oy = (H - vh * k) / 2,
    f = $("camF").getBoundingClientRect(),
    o = v.getBoundingClientRect();
  const c = document.createElement("canvas");
  c.width = vw;
  c.height = vh;
  c.getContext("2d").drawImage(v, 0, 0, vw, vh);
  const r = {
    x: (f.left - o.left - ox) / k,
    y: (f.top - o.top - oy) / k,
    w: f.width / k,
    h: f.height / k,
  };
  c.toBlob(
    (b) => {
      camStop();
      if (b) cropOpen(b, r);
    },
    "image/jpeg",
    0.92,
  );
};

let crImg = null,
  crR = null,
  crV = null,
  crK = 1,
  crO = [0, 0];
async function cropOpen(src, rect) {
  let im;
  const u = URL.createObjectURL(src);
  try {
    im = await loadImg(u);
  } catch (e) {
    URL.revokeObjectURL(u);
    msg(t("badImage"));
    return;
  }
  if (crImg) URL.revokeObjectURL(crImg.src);
  crImg = im;
  $("crI").src = u;
  const w = im.naturalWidth,
    h = im.naturalHeight;
  crR = rect ? crClamp({ ...rect }, w, h) : { x: 0, y: 0, w, h };
  crV = rect ? crFit(crR) : { x: 0, y: 0, w, h };
  $("crop").hidden = false;
  $("crop").classList.remove("anim");
  cropLayout();
}
function crClamp(r, w, h) {
  r.w = Math.min(Math.max(r.w, 16), w);
  r.h = Math.min(Math.max(r.h, 16), h);
  r.x = Math.min(Math.max(r.x, 0), w - r.w);
  r.y = Math.min(Math.max(r.y, 0), h - r.h);
  return r;
}
function crFit(r) {
  const W = crImg.naturalWidth,
    H = crImg.naturalHeight,
    p = 0.12 * Math.max(r.w, r.h),
    v = { x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p };
  if (v.w >= W) {
    v.x = 0;
    v.w = W;
  } else v.x = Math.min(Math.max(v.x, 0), W - v.w);
  if (v.h >= H) {
    v.y = 0;
    v.h = H;
  } else v.y = Math.min(Math.max(v.y, 0), H - v.h);
  return v;
}
function cropLayout() {
  if (!crImg || $("crop").hidden) return;
  const s = $("crS"),
    w = crImg.naturalWidth,
    h = crImg.naturalHeight,
    SW = s.clientWidth,
    SH = s.clientHeight,
    v = crV;
  const k = (crK = Math.min(
    (SW - 40) / v.w,
    (SH - 20) / v.h,
    Math.max(2, Math.min((SW - 40) / w, (SH - 20) / h)),
  ));
  crO = [(SW - v.w * k) / 2 - v.x * k, (SH - v.h * k) / 2 - v.y * k];
  const i = $("crI");
  i.style.width = w * k + "px";
  i.style.height = h * k + "px";
  i.style.left = crO[0] + "px";
  i.style.top = crO[1] + "px";
  cropDraw();
}
function cropDraw() {
  const b = $("crB").style;
  b.left = crO[0] + crR.x * crK + "px";
  b.top = crO[1] + crR.y * crK + "px";
  b.width = crR.w * crK + "px";
  b.height = crR.h * crK + "px";
}
$("crB").onpointerdown = (e) => {
  e.preventDefault();
  const hd = e.target.dataset.h || "m",
    s0 = { ...crR },
    x0 = e.clientX,
    y0 = e.clientY,
    w = crImg.naturalWidth,
    h = crImg.naturalHeight,
    m = 16;
  e.target.setPointerCapture(e.pointerId);
  $("crop").classList.remove("anim");
  const mv = (ev) => {
    const dx = (ev.clientX - x0) / crK,
      dy = (ev.clientY - y0) / crK;
    let { x, y, w: rw, h: rh } = s0;
    if (hd === "m") {
      x += dx;
      y += dy;
    } else {
      if (hd.includes("w")) {
        const nx = Math.min(Math.max(0, x + dx), x + rw - m);
        rw += x - nx;
        x = nx;
      }
      if (hd.includes("e")) rw = Math.min(Math.max(m, rw + dx), w - x);
      if (hd.includes("n")) {
        const ny = Math.min(Math.max(0, y + dy), y + rh - m);
        rh += y - ny;
        y = ny;
      }
      if (hd.includes("s")) rh = Math.min(Math.max(m, rh + dy), h - y);
    }
    crR = crClamp({ x, y, w: rw, h: rh }, w, h);
    cropDraw();
  };
  const up = () => {
    e.target.removeEventListener("pointermove", mv);
    e.target.removeEventListener("pointerup", up);
    e.target.removeEventListener("pointercancel", up);
    crV = crFit(crR);
    $("crop").classList.add("anim");
    cropLayout();
  };
  e.target.addEventListener("pointermove", mv);
  e.target.addEventListener("pointerup", up);
  e.target.addEventListener("pointercancel", up);
};
const cropClose = () => {
  $("crop").hidden = true;
  if (crImg) URL.revokeObjectURL(crImg.src);
  crImg = null;
};
$("crX").onclick = cropClose;
$("crR").onclick = () => {
  const w = crImg.naturalWidth,
    h = crImg.naturalHeight,
    c = document.createElement("canvas");
  c.width = h;
  c.height = w;
  const g = c.getContext("2d");
  g.translate(h, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(crImg, 0, 0);
  const r = { x: h - crR.y - crR.h, y: crR.x, w: crR.h, h: crR.w };
  c.toBlob((b) => b && cropOpen(b, r), "image/jpeg", 0.92);
};
$("crOk").onclick = () => {
  const r = crR,
    c = document.createElement("canvas");
  c.width = Math.round(r.w);
  c.height = Math.round(r.h);
  c.getContext("2d").drawImage(crImg, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
  c.toBlob(
    (b) => {
      cropClose();
      if (b) photoUse(b);
      else msg(t("badImage"));
    },
    "image/jpeg",
    0.92,
  );
};
$("spCrop").onclick = async () => {
  const cur = spId ? await getSp(spId) : spNew && spNew.blob;
  if (cur) cropOpen(cur);
};
addEventListener("resize", () => {
  if (!$("cam").hidden) camLayout();
  cropLayout();
});
addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Escape") return;
    if (!$("crop").hidden) {
      cropClose();
      e.stopImmediatePropagation();
    } else if (!$("cam").hidden) {
      camStop();
      e.stopImmediatePropagation();
    }
  },
  true,
);
$("spRot").onclick = async () => {
  const cur = spId ? await getSp(spId) : spNew && spNew.blob;
  if (!cur) return;
  const r = await spineBlob(cur, true);
  if (!spId) {
    spNew.blob = r;
    spineFill();
    return;
  }
  const x = rackGet(spId);
  await setSpine(spId, r, x ? {} : {});
  rackRefresh();
};
$("spDelPh").onclick = async () => {
  if (!spId) {
    spNew.blob = null;
    spineFill();
    return;
  }
  await setSpine(spId, null);
  msg(t("spinePhotoOff"));
  rackRefresh();
};
$("spOpen").onclick = () => {
  const id = spId;
  show(null);
  if (id) openBook(id);
};
$("spSave").onclick = async () => {
  const base = paperBase();
  if (!base.title) {
    msg(t("needTitle"));
    $("spTitle").focus();
    return;
  }
  const id = newId();
  rackItem(id, { ...base, created: now(), stars: spNew?.stars || 0, review: spNew?.review || "" });
  await setSpine(id, (spNew && spNew.blob) || null, base);
  if (!(spNew && spNew.blob)) {
    const x = rackGet(id);
    x.spine = 0;
  }
  for (const fc of ["front", "back"])
    if (spNew && spNew[fc]) await setPhoto(id, fc, spNew[fc], base);
  show(null);
  msg(t("paperAdded", { t: base.title }));
  rackRefresh();
};
const paperEdit = () => {
  if (!spId) return;
  const x = rackGet(spId);
  if (!x || x.kind !== "paper") return;
  const base = paperBase();
  if (!base.title || (base.title === x.title && base.author === x.author)) return;
  Object.assign(x, base, { updated: now() });
  saveRack();
  rackRefresh();
};
$("spTitle").onchange = paperEdit;
$("spAuthor").onchange = paperEdit;
$("spDel").onclick = async () => {
  const x = rackGet(spId);
  if (!x || !confirm(t("confirmRemovePaper", { t: x.title }))) return;
  x.deleted = 1;
  x.updated = now();
  for (const fc of FACES) {
    const k = fkey(x.id, fc);
    x[fc] = 0;
    await delSp(k);
    spSet("noveliaSpineAt", k, 0);
    dropUrl(k);
  }
  saveRack();
  show(null);
  msg(t("paperRemoved"));
  rackRefresh();
};

let askCb = null;
function ask(title, value) {
  return new Promise((ok) => {
    askCb = ok;
    $("askTitle").textContent = title;
    $("askIn").value = value || "";
    show("shAsk");
    setTimeout(() => {
      $("askIn").focus();
      $("askIn").select();
    }, 300);
  });
}
$("askOk").onclick = () => {
  const cb = askCb;
  askCb = null;
  show(null);
  const v = $("askIn").value.trim();
  cb && cb(v || null);
};
$("askNo").onclick = () => {
  const cb = askCb;
  askCb = null;
  show(null);
  cb && cb(null);
};
$("askIn").onkeydown = (e) => {
  if (e.key === "Enter") $("askOk").click();
};
let menuHash = null;
async function bookMenu(hash) {
  const b = await getB(hash);
  if (!b) return;
  menuHash = hash;
  const cv = $("bkCover");
  cv.innerHTML = "";
  cv.append(coverEl(b));
  $("bkTitle").textContent = b.title;
  $("bkAuthor").textContent = b.author || "";
  $("bkCoverReset").style.display = b.coverCustom ? "" : "none";
  const st = statusOf(b);
  $("bkDone").style.display = st === "done" ? "none" : "";
  $("bkUnread").style.display = st === "unread" ? "none" : "";
  fillBookCols(hash);
  fillBkRate(b.reviewStars, b.reviewText);
  favBtn(!!b.fav);
  show("shBook");
}
function rateBox(p, save) {
  const el = $(p + "Rate");
  el.innerHTML = `<div class="lbl" id="${p}RateL">${t("myRating")}</div><div class="stars" role="radiogroup" aria-labelledby="${p}RateL"></div><label class="field"><span>${t("reviewLabel")}</span><textarea rows="3" maxlength="2000"></textarea></label><p class="mut" style="margin: 0 2px; font-size: 13px">${t("reviewTip")}</p><div class="acts" style="margin-top: 4px"><button class="btn ghost">${t("clearReview")}</button></div>`;
  const st = el.querySelector(".stars"),
    tx = el.querySelector("textarea"),
    clr = el.querySelector(".acts .btn");
  const fill = (stars, text) => {
    st.innerHTML = [1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<label title="${t("starsN", { n: i })}"><input type="radio" name="${p}Star" value="${i}" aria-label="${t("starsN", { n: i })}"${stars === i ? " checked" : ""} />${ico("star")}</label>`,
      )
      .join("");
    tx.value = text || "";
    clr.hidden = !stars && !text;
  };
  const go = async (stars, text, note) => {
    text = text.slice(0, 2000);
    if (!(await save(stars, text))) return;
    if (stars || text) clr.hidden = false;
    else {
      fill(0, "");
      st.querySelector("input").focus();
    }
    msg(t(note));
  };
  st.onchange = (e) => go(+e.target.value, tx.value.trim(), "rated");
  tx.onchange = () =>
    go(+(st.querySelector(":checked")?.value || 0), tx.value.trim(), "reviewSaved");
  clr.onclick = () => go(0, "", "reviewCleared");
  return fill;
}
async function rateBook(hash, stars, text) {
  const b = cur && cur.hash === hash ? cur : await getB(hash);
  if (!b) return false;
  Object.assign(b, { reviewStars: stars, reviewText: text, reviewUpdated: now() });
  await putB(b);
  render();
  if (dav) dav.push(b).catch(() => {});
  return true;
}
const fillBkRate = rateBox("bk", (s, x) => rateBook(menuHash, s, x));
const fillSpRate = rateBox("sp", async (s, x) => {
  if (!spId) return !!Object.assign(spNew, { stars: s, review: x });
  if (await getB(spId)) return rateBook(spId, s, x);
  const it = rackGet(spId);
  if (!it) return false;
  Object.assign(it, { stars: s, review: x, updated: now() });
  saveRack();
  return true;
});
let fnHash = null;
const fillFnRate = rateBox("fn", (s, x) => rateBook(fnHash, s, x));
const fnAsked = new Set();
function askRate(b) {
  if (b.reviewStars || b.reviewText || fnAsked.has(b.hash)) return;
  fnAsked.add(b.hash);
  fnHash = b.hash;
  $("fnT").textContent = t("rateAskT", { t: b.title });
  fillFnRate(0, "");
  show("shRate");
}
$("fnOk").onclick = () => show(null);
function fillBookCols(hash) {
  const L = $("bkCols");
  L.innerHTML = "";
  live()
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, LANG))
    .forEach((c) => {
      const d = document.createElement("div");
      d.className = "citem" + (c.books.includes(hash) ? " on" : "");
      d.innerHTML = `<span class="ck">${ico("check")}</span><span class="tx"><b></b></span><small>${c.books.length}</small>`;
      d.querySelector("b").textContent = c.name;
      d.onclick = () => {
        toggleIn(c, hash, !c.books.includes(hash));
        fillBookCols(hash);
        render();
      };
      L.append(d);
    });
  const n = document.createElement("div");
  n.className = "citem";
  n.style.color = "var(--ac)";
  n.innerHTML = `<span class="ck" style="border-style:dashed;color:var(--ac)">${ico("plus")}</span><span class="tx"><b>${t("newCol")}</b></span>`;
  n.onclick = async () => {
    const name = await ask(t("newColQ"), "");
    if (name != null) {
      makeCol(name, [hash]);
      render();
    }
    bookMenu(hash);
  };
  L.append(n);
}
$("bkCoverFile").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f || !menuHash) return;
  try {
    await setCover(menuHash, await fileToCover(f));
    show(null);
    msg(t("coverSet"));
  } catch (x) {
    msg(t("badImage"));
  }
};
$("bkCoverReset").onclick = async () => {
  if (!menuHash) return;
  await setCover(menuHash, null);
  show(null);
  msg(t("coverReset"));
};
$("bkDel").onclick = async () => {
  const b = await getB(menuHash);
  if (!b) return;
  if (!confirm(t("confirmRemove", { t: b.title }))) return;
  show(null);
  await delB(b.hash);
  COLS.forEach((c) => {
    if (c.books.includes(b.hash)) {
      c.books = c.books.filter((h) => h !== b.hash);
      c.updated = now();
    }
  });
  saveCols();
  await dav?.push(b, true);
  render();
};

async function markStatus(hash, st) {
  const b = cur && cur.hash === hash ? cur : await getB(hash);
  if (!b) return;
  if (st === "done") b.progress = 1;
  else {
    b.progress = 0;
    b.cfi = "";
    delete b.lastRead;
  }
  b.posUpdated = now();
  await putB(b);
  show(null);
  render();
  msg(t(st === "done" ? "markedDone" : "markedUnread"));
  if (dav) dav.push(b).catch(() => {});
  if (st === "done") askRate(b);
}
$("bkRename").onclick = async () => {
  const b = await getB(menuHash);
  if (!b) return;
  const name = await ask(t("renameBookQ"), b.title);
  if (!name || name === b.title) return bookMenu(b.hash);
  Object.assign(b, { title: name.slice(0, 300), nameUpdated: now() });
  await putB(b);
  render();
  msg(t("renamed"));
  if (dav) dav.push(b).catch(() => {});
};

$("bkShare").onclick = async () => {
  const b = await getB(menuHash);
  if (!b) return;
  if (!dav) {
    msg(t("shareLogin"));
    show("shCfg");
    return;
  }
  $("shrTitle").textContent = t("shareT", { t: b.title });
  $("shrNotes").checked = false;
  shareReset(b);
  show("shShare");
};
function shareReset(b) {
  $("shrLinkF").hidden = true;
  $("shrGo").lastElementChild.textContent = t("shareMake");
  $("shrGo").onclick = () => makeShare(b);
  $("shrNotes").onchange = () => shareReset(b);
}

async function makeShare(b) {
  const g = $("shrGo");
  g.disabled = true;
  try {
    await dav.push((await getB(b.hash)) || b);
    const r = await dav.share(b.hash, $("shrNotes").checked);
    $("shrLink").value = r.url;
    $("shrLinkF").hidden = false;
    g.lastElementChild.textContent = t("shareCopy");
    g.onclick = () => sendShare(b, r.url);
    sendShare(b, r.url);
  } catch (e) {
    msg(e.msg || t("syncError"));
  } finally {
    g.disabled = false;
  }
}
function sendShare(b, url) {
  if (document.documentElement.classList.contains("phone") && navigator.share)
    return navigator.share({ title: b.title, url }).catch(() => {});
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
    () => msg(t("shareCopied")),
    () => {
      $("shrLink").select();
    },
  );
}

async function shareLink() {
  const s = new URLSearchParams(location.hash.slice(1)).get("share");
  if (s) {
    sessionStorage.noveliaShare = s;
    history.replaceState(null, "", location.pathname + location.search);
  }
  const tok = sessionStorage.noveliaShare;
  if (!tok) return;
  if (!dav) {
    msg(t("shareLoginOpen"));
    show("shCfg");
    return;
  }
  sessionStorage.removeItem("noveliaShare");
  try {
    const i = await dav.shareInfo(tok);
    if (!(i.have && !i.notes)) {
      if (
        !confirm(t(i.notes ? "shareAskN" : "shareAsk", { n: i.from || t("someone"), t: i.title }))
      )
        return;
      await dav.shareAccept(tok);
    }
    await dav.pullOne(i.hash);
    await render();
    if (!i.have) msg(t("shareAdded"));
    openBook(i.hash);
  } catch (e) {
    msg(e.msg || t("syncError"));
  }
}
addEventListener("hashchange", shareLink);
$("bkDone").onclick = () => menuHash && markStatus(menuHash, "done");
function favBtn(on) {
  const f = $("bkFav");
  f.classList.toggle("on", on);
  f.setAttribute("aria-pressed", String(on));
  f.title = t(on ? "favDel" : "favAdd");
  f.setAttribute("aria-label", f.title);
}
$("bkFav").onclick = async () => {
  const b = menuHash && (cur && cur.hash === menuHash ? cur : await getB(menuHash));
  if (!b) return;
  Object.assign(b, { fav: !b.fav, favUpdated: now() });
  await putB(b);
  favBtn(b.fav);
  render();
  msg(t(b.fav ? "favAdded" : "favRemoved"));
  if (dav) dav.push(b).catch(() => {});
};
$("bkUnread").onclick = () => menuHash && markStatus(menuHash, "unread");
async function pickBooks(id) {
  const c = colById(id);
  if (!c) return;
  $("pickTitle").textContent = t("addToColT", { t: c.name });
  const L = $("pickList");
  L.innerHTML = "";
  const all = (await allB()).sort((a, b) => a.title.localeCompare(b.title, LANG));
  all.forEach((b) => {
    const d = document.createElement("div");
    d.className = "citem" + (c.books.includes(b.hash) ? " on" : "");
    d.innerHTML = `<span class="ck">${ico("check")}</span><span class="mc"></span><span class="tx"><b></b><span></span></span>`;
    d.querySelector(".mc").append(coverEl(b));
    d.querySelector("b").textContent = b.title;
    d.querySelector(".tx span").textContent = b.author || "";
    d.onclick = () => {
      const on = !c.books.includes(b.hash);
      toggleIn(c, b.hash, on);
      d.classList.toggle("on", on);
    };
    L.append(d);
  });
  show("shPick");
}
$("pickDone").onclick = () => {
  show(null);
  render();
};
let menuCol = null;
function colMenu(id) {
  const c = colById(id);
  if (!c) return;
  menuCol = id;
  $("colMenuTitle").textContent = c.name;
  show("shCol");
}
$("colAdd").onclick = () => pickBooks(menuCol);
$("colRename").onclick = async () => {
  const c = colById(menuCol);
  if (!c) return;
  const name = await ask(t("renameColQ"), c.name);
  if (name != null) {
    c.name = name.slice(0, 80);
    touchCol(c);
    render();
  }
};
$("colDelete").onclick = () => {
  const c = colById(menuCol);
  if (!c) return;
  if (!confirm(t("confirmDelCol", { t: c.name }))) return;
  Object.assign(c, { deleted: 1, books: [], name: "" });
  touchCol(c);
  show(null);
  if (shelf === c.id) shelf = null;
  render();
  msg(t("colDeleted"));
};

async function setCover(hash, blob) {
  const b = cur && cur.hash === hash ? cur : await getB(hash);
  if (!b) return;
  Object.assign(b, {
    customCover: blob,
    coverCustom: !!blob,
    coverUpdated: now(),
    coverSent: false,
  });
  await putB(b);
  render();
  if (dav) dav.push(b).catch(() => {});
}
async function addFiles(files) {
  let n = 0,
    d = 0;
  const into = shelf && colById(shelf);
  for (const f of files) {
    if (!/\.epub$/i.test(f.name) && f.type !== "application/epub+zip") continue;
    try {
      const buf = await f.arrayBuffer(),
        dup = !!(await getB(await sha1(buf))),
        h = await addBuf(buf);
      if (into) toggleIn(into, h, true);
      dup ? d++ : n++;
    } catch (x) {
      msg(t("unreadable", { f: f.name }));
    }
  }
  if (n || d)
    msg([n && tn(n, "added1", "addedN"), d && tn(d, "dup1", "dupN")].filter(Boolean).join(" · "));
  render();
  dav
    ?.syncAll()
    .then(render)
    .catch(() => {});
}
$("file").onchange = async (e) => {
  await addFiles(e.target.files);
  e.target.value = "";
};
let dragN = 0;
addEventListener("dragenter", (e) => {
  e.preventDefault();
  dragN++;
  document.body.classList.add("dragging");
});
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("dragleave", () => {
  if (--dragN <= 0) {
    dragN = 0;
    document.body.classList.remove("dragging");
  }
});
addEventListener("drop", (e) => {
  e.preventDefault();
  dragN = 0;
  document.body.classList.remove("dragging");
  addFiles(e.dataTransfer.files);
});

if (S.line > 4) S.line /= 10;
const save = () => (localStorage.noveliaS = JSON.stringify(S));
const dark = (h) => {
  const n = parseInt(h.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 < 0.5;
};

function outer() {
  const r = document.documentElement;
  r.style.setProperty("--bg", S.bg);
  r.style.setProperty("--fg", S.fg);
  r.classList.toggle("dark", dark(S.bg));
  r.style.setProperty("--mw", Math.round(S.size * 50 + 2 * S.margin) + "px");

  const mf = document.querySelector("link[rel=manifest]");
  if (mf && /^#[0-9a-f]{6}$/i.test(S.bg)) mf.href = "manifest.json?c=" + S.bg.slice(1);
  document.querySelector("meta[name=theme-color]").content = S.bg;
  window.NoveliaAndroid?.setBar?.(S.bg);
  window.noveliaDesktop?.setBar?.(S.bg, S.fg);
  veil();
}
let lux = null;
window.onLux = (v) => {
  lux = v;
  veil();
};
const hasLux = () => !!window.NoveliaAndroid?.setLight;
function light() {
  const f =
    S.lightAuto && hasLux() && lux != null
      ? Math.min(1, Math.max(0, Math.log10(Math.max(lux, 1) / 5) / Math.log10(40)))
      : null;
  return f == null ? [S.bright, S.warm] : [Math.round(50 + 50 * f), Math.round(30 + 35 * f) * 100];
}
function veil() {
  const [b, k] = light(),
    v = $("veil"),
    x = k / 100,
    c = k >= 6500 ? [255, 255, 255] : [255, 99.47 * Math.log(x) - 161.12, 138.52 * Math.log(x - 10) - 305.04];
  v.hidden = b >= 100 && k >= 6500;
  v.style.backgroundColor = `rgb(${c.map((n) => Math.round((Math.min(255, Math.max(0, n)) * b) / 100)).join(",")})`;
  if ($("shSet").classList.contains("on")) ctl();
}
const css = () => {
  const f = S.font ? `"${S.font}",serif` : "",
    sc = S.flow === "scrolled",
    fp = sc && S.focus ? Math.round(($("view").clientHeight - S.size * S.line) / 2) : 0;
  return `${fp ? `body{padding-top:${fp}px !important;padding-bottom:${fp}px !important}` : ""}html,body{background:${S.bg} !important;color:${S.fg} !important}html{font-size:${S.size}px !important}
body{font-size:1em !important;line-height:${S.line} !important;${sc ? `padding:0 ${S.margin}px !important;box-sizing:border-box;` : ""}}
body *{color:${S.fg} !important;background-color:transparent !important;${f ? `font-family:${f} !important;` : ""}}
p,li,div,blockquote{font-size:1em !important;line-height:${S.line} !important}${S.justify ? "p{text-align:justify !important;hyphens:auto}" : ""}a,a *{color:${dark(S.bg) ? "#a798ff" : "#5a47c4"} !important}
::selection{background:${dark(S.bg) ? "rgba(167,152,255,.35)" : "rgba(109,91,208,.25)"}}img,svg{max-width:100% !important;height:auto}img{max-height:90vh !important}img,image{-webkit-touch-callout:none}
${S.para > 0 ? `p{margin-top:0 !important;margin-bottom:${S.para}em !important}` : ""}${S.indent >= 0 ? `p{text-indent:${S.indent}em !important}` : ""}
${S.weight && S.weight != 400 ? `p,li,dd,blockquote,td{font-weight:${S.weight} !important}` : ""}${S.letter ? `body{letter-spacing:${S.letter}em !important;word-spacing:${(S.letter * 2).toFixed(3)}em !important}` : ""}`;
};
const fontLink = (c) => {
  if (!WEBFONTS.includes(S.font) || c.document.getElementById("wf-" + S.font)) return;
  const l = c.document.createElement("link");
  l.id = "wf-" + S.font;
  l.rel = "stylesheet";
  l.href = new URL("fonts/" + S.font.toLowerCase().replace(/ /g, "-") + ".css", location.href);
  c.document.head.appendChild(l);
};

const IMGPAGE =
  ".fn-imgpage body,.fn-imgpage body *{position:static !important;height:auto !important;min-height:0 !important;overflow:visible !important;columns:auto !important}.fn-imgpage img{display:block !important;margin:0 auto !important;max-height:calc(100vh - 2.5em) !important;width:auto !important;object-fit:contain}";

const ODF = () =>
  [
    ["400", "normal"],
    ["700", "normal"],
    ["400", "italic"],
    ["700", "italic"],
  ]
    .map(
      ([w, st]) =>
        `@font-face{font-family:"OpenDyslexic";font-weight:${w};font-style:${st};font-display:swap;src:url(${new URL("fonts/od-" + w + "-" + st + ".woff2", location.href)}) format("woff2")}`,
    )
    .join("");
const styleC = (c) => {
  fontLink(c);
  const d = c.document;
  let s = d.getElementById("fs");
  if (!s) {
    s = d.createElement("style");
    s.id = "fs";
    d.head.appendChild(s);
  }
  if (
    d.body &&
    d.images.length === 1 &&
    !d.querySelector("svg") &&
    (d.body.textContent || "").trim().length < 40
  )
    d.documentElement.classList.add("fn-imgpage");
  s.textContent = (S.font === "OpenDyslexic" ? ODF() : "") + css() + IMGPAGE;
};
Object.entries(THEMES).forEach(([k, [b, f]]) => {
  const d = document.createElement("button");
  d.className = "theme";
  d.dataset.k = k;
  d.style.cssText = `background:${b};color:${f}`;
  d.innerHTML = `<b>Aa</b>${t("th_" + k)}`;
  d.onclick = () => {
    Object.assign(S, { theme: k, bg: b, fg: f });
    ctl();
    setS();
  };
  $("themes").append(d);
});
$("cBg").oninput = (e) => {
  S.bg = e.target.value;
  S.theme = "perso";
  ctl();
  setS();
};
$("cFg").oninput = (e) => {
  S.fg = e.target.value;
  S.theme = "perso";
  ctl();
  setS();
};
let auto = false,
  autoF = 0,
  autoHold = 0;
function autoRun(on) {
  auto = on;
  $("auto").checked = on;
  cancelAnimationFrame(autoF);
  if (!on) return;
  let last = performance.now(),
    acc = 0,
    page = 0,
    still = 0;
  const step = (t) => {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    autoF = requestAnimationFrame(step);
    if (!rend || document.querySelector(".sheet.on") || voice.on || t < autoHold) return;
    const px = S.autoSpeed * 8 * dt;
    if (S.flow === "scrolled") {
      const c = rend.manager?.container;
      if (!c || (acc += px) < 1) return;
      const top = c.scrollTop;
      c.scrollTop = top + Math.floor(acc);
      acc %= 1;
      still = c.scrollTop === top ? still + dt : 0;
      if (still > 3) autoRun(false);
    } else if (loc?.atEnd) autoRun(false);
    else if ((page += px) >= ($("viewer").clientHeight || innerHeight)) {
      page = 0;
      turn(1);
    }
  };
  autoF = requestAnimationFrame(step);
}
const ctl = () => {
  $("auto").checked = auto;
  $("focus").checked = !!S.focus;
  $("focusV").hidden = !(S.focus && S.flow === "scrolled");
  if (!$("focusV").style.getPropertyValue("--lh"))
    $("focusV").style.setProperty("--lh", S.size * S.line * 1.3 + "px");
  $("discord").checked = !!S.discord;
  $("focusV").style.setProperty("--fb", S.bg);
  $("autoSpeed").value = S.autoSpeed;
  $("oAuto").textContent = S.autoSpeed;
  $("lightRow").hidden = !hasLux();
  $("lightAuto").checked = !!S.lightAuto;
  $("bright").disabled = $("warm").disabled = S.lightAuto && hasLux();
  const [b, k] = light();
  $("bright").value = b;
  $("warm").value = (6500 - k) / 100;
  $("oBright").textContent = b + " %";
  $("oWarm").textContent = k + " K";
  $("size").value = S.size;
  $("line").value = Math.round(S.line * 10);
  $("margin").value = S.margin;
  $("justify").checked = !!S.justify;
  $("para").value = Math.round(S.para * 10);
  $("weight").value = S.weight;
  $("letter").value = Math.round(S.letter * 100);
  $("oPara").textContent = S.para > 0 ? S.para.toFixed(1) + " em" : t("bookPara");
  $("oWeight").textContent = TX[LANG]["w" + S.weight] || S.weight;
  $("oLetter").textContent = S.letter ? "+" + pctS(S.letter) : t("normal");
  document
    .querySelectorAll("#indSeg button")
    .forEach((b) => b.classList.toggle("on", +b.dataset.i === +S.indent));
  $("oSize").textContent = S.size + " px";
  $("oLine").textContent = (+S.line).toFixed(1);
  $("oMargin").textContent = S.margin;
  $("cBg").value = S.bg;
  $("cFg").value = S.fg;
  document
    .querySelectorAll(".theme")
    .forEach((x) =>
      x.classList.toggle(
        "on",
        x.dataset.k === S.theme ||
          (THEMES[x.dataset.k][0] === S.bg && THEMES[x.dataset.k][1] === S.fg),
      ),
    );
  document
    .querySelectorAll("#flowSeg button")
    .forEach((b) => b.classList.toggle("on", b.dataset.f === S.flow));
  const fs = $("font");
  if (S.font && ![...fs.options].some((o) => o.value === S.font))
    fs.add(new Option(S.font, S.font));
  fs.value = S.font;
  document
    .querySelectorAll("#shSet input[type=range]")
    .forEach((r) => r.style.setProperty("--v", ((r.value - r.min) / (r.max - r.min)) * 100 + "%"));
};
ctl();
$("auto").onchange = (e) => autoRun(e.target.checked);
$("focus").onchange = (e) => {
  S.focus = e.target.checked;
  if (S.focus) S.flow = "scrolled";
  ctl();
  setS();  focusAt = null;
  if (S.focus) setTimeout(() => focusStep(0), 600);
};
const PARA = "p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,figure,dt,dd,tr";
let focusAt = null,
  focusFix = 0,
  focusT = 0;
function focusParas(c) {
  const cr = c.getBoundingClientRect(),
    out = [];
  for (const f of c.querySelectorAll("iframe")) {
    const b = f.contentDocument?.body;
    if (!b) continue;
    const fr = f.getBoundingClientRect();
    for (const e of b.querySelectorAll(PARA)) {
      if (e.querySelector(PARA) || !(e.textContent.trim() || e.querySelector("img,svg"))) continue;
      const r = e.getBoundingClientRect();
      if (r.height) out.push({ top: fr.top - cr.top + c.scrollTop + r.top, h: r.height });
    }
  }
  return out;
}
function focusStep(d) {
  const c = rend?.manager?.container;
  if (!c || !S.focus || S.flow !== "scrolled") return false;
  const ps = focusParas(c),
    H = c.clientHeight,
    mid = c.scrollTop + H / 2;
  if (!ps.length) return true;
  const L = S.size * S.line,
    W = document.documentElement.classList.contains("phone")
      ? (Math.floor((H * 0.6) / L) + 0.6) * L
      : H,
    pad = L * 0.3 + (H - W) / 2,
    go = (top) => {
      const to = () =>
        c.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      to();
      clearTimeout(focusFix);
      const p = focusAt;
      if (top > c.scrollHeight - H + 2) focusFix = setTimeout(() => p === focusAt && to(), 700);
    },
    lo = (p) => p.top - pad,
    hi = (p) => Math.max(lo(p), p.top + p.h + pad - H),
    big = (p) => p.h + L * 0.6 > W;
  const stale = !focusAt || mid < focusAt.top - H / 2 || mid > focusAt.top + focusAt.h + H / 2;
  if (!stale && d && big(focusAt)) {
    const t = c.scrollTop;
    if (d > 0 ? t < hi(focusAt) - 1 : t > lo(focusAt) + 1)
      return go(Math.max(lo(focusAt), Math.min(hi(focusAt), t + d * Math.max(L, Math.floor(W / L - 2) * L)))), true;
  }
  let i = stale ? -1 : ps.findIndex((p) => Math.abs(p.top - focusAt.top) < 2);
  if (i < 0) i = ps.findIndex((p) => p.top + p.h > mid);
  if (i < 0) i = ps.length - 1;
  if (!stale) {
    if (!ps[i + d]) return go(c.scrollTop + (d * H) / 2), (focusAt = null), true;
    i += d;
  }
  const p = (focusAt = ps[i]);
  $("focusV").style.setProperty("--lh", Math.min(p.h + L * 0.6, W) + "px");
  go(big(p) ? (d < 0 ? hi(p) : lo(p)) : p.top + p.h / 2 - H / 2);
  return true;
}
let focusRs;
new ResizeObserver(() => {
  clearTimeout(focusRs);
  focusRs = setTimeout(() => {
    if (focusAt && focusAt.h > $("view").clientHeight / 2) return;
    focusAt = null;
    focusStep(0);
  }, 350);
}).observe($("view"));
const focusWheel = (e) => {
  if (Math.abs(e.deltaY) < 1 || !S.focus || S.flow !== "scrolled") return;
  if (Date.now() - focusT > 250 && focusStep(Math.sign(e.deltaY))) focusT = Date.now();
  e.preventDefault();
  e.stopPropagation();
};
$("bright").oninput = (e) => {
  S.bright = +e.target.value;
  ctl();
  save();
  veil();
};
$("warm").oninput = (e) => {
  S.warm = 6500 - e.target.value * 100;
  ctl();
  save();
  veil();
};
$("lightAuto").onchange = (e) => {
  S.lightAuto = e.target.checked;
  window.NoveliaAndroid?.setLight?.(S.lightAuto);
  ctl();
  save();
  veil();
};
if (S.lightAuto) window.NoveliaAndroid?.setLight?.(true);
$("autoSpeed").oninput = (e) => {
  S.autoSpeed = +e.target.value;
  ctl();
  save();
};
["size", "margin"].forEach(
  (k) =>
    ($(k).oninput = (e) => {
      S[k] = +e.target.value;
      ctl();
      setS();
    }),
);
$("line").oninput = (e) => {
  S.line = e.target.value / 10;
  ctl();
  setS();
};
$("justify").onchange = (e) => {
  S.justify = e.target.checked;
  setS();
};
$("para").oninput = (e) => {
  S.para = e.target.value / 10;
  ctl();
  setS();
};
$("weight").oninput = (e) => {
  S.weight = +e.target.value;
  ctl();
  setS();
};
$("letter").oninput = (e) => {
  S.letter = e.target.value / 100;
  ctl();
  setS();
};
document.querySelectorAll("#indSeg button").forEach(
  (b) =>
    (b.onclick = () => {
      S.indent = +b.dataset.i;
      ctl();
      setS();
    }),
);
function syncUI() {
  $("syncGroups").innerHTML = Object.keys(SYNC_GROUPS)
    .map(
      (g) =>
        `<div class="row"><label for="sg_${g}">${t("sg_" + g)}</label><span class="switch"><input type="checkbox" id="sg_${g}" data-g="${g}"${(S.nosync || []).includes(g) ? "" : " checked"}><span></span></span></div>`,
    )
    .join("");
  $("syncGroups")
    .querySelectorAll("input")
    .forEach(
      (i) =>
        (i.onchange = () => {
          const g = i.dataset.g;
          S.nosync = (S.nosync || []).filter((x) => x !== g);
          if (!i.checked) S.nosync.push(g);
          save();
          if (i.checked) dav?.pullKeys(SYNC_GROUPS[g]).catch(() => {});
        }),
    );
}
syncUI();
$("resetS").onclick = () => {
  Object.assign(S, DEFAULTS);
  ctl();
  setS();
  msg(t("lookReset"));
};
$("font").onchange = (e) => {
  S.font = e.target.value;
  setS();
};
document.querySelectorAll("#flowSeg button").forEach(
  (b) =>
    (b.onclick = () => {
      S.flow = b.dataset.f;
      ctl();
      setS();
    }),
);
let old = {},
  setT;
function setS(remote) {
  if (!remote) {
    S.updated = now();
    clearTimeout(setT);
    setT = setTimeout(() => dav?.settings().catch(() => {}), 2000);
  }
  save();
  outer();
  if (!rend) return;
  const lay = [
    "size",
    "line",
    "margin",
    "font",
    "flow",
    "justify",
    "para",
    "indent",
    "weight",
    "letter",
    "focus",
  ].some((k) => old[k] !== S[k]);
  old = { ...S };
  if (lay) {
    clearTimeout(timer);
    timer = setTimeout(() => build(cur_cfi()), 300);
  } else rend.getContents().forEach(styleC);
}
const cur_cfi = () => cur.cfi;

(() => {
  let l = "";
  try {
    l = localStorage.noveliaLang || "";
  } catch (e) {}
  document.querySelectorAll("#langSeg button").forEach((b) => {
    b.classList.toggle("on", b.dataset.l === l);
    b.onclick = () => {
      try {
        b.dataset.l
          ? (localStorage.noveliaLang = b.dataset.l)
          : localStorage.removeItem("noveliaLang");
      } catch (e) {}
      if (dav) dav.setLang(b.dataset.l || LANG).catch(() => {});
      location.reload();
    };
  });
})();

async function openBook(hash) {
  if (dav && !VOICES)
    dav.ttsVoices().then(
      (v) => (VOICES = v),
      () => {},
    );

  if (dav?.ttsWarm) {
    const v = jget("noveliaVoice", {}).voice;
    if (v && !/^[ga]:/.test(v)) dav.ttsWarm(v).catch(() => {});
  }
  try {
    await dav?.pullOne?.(hash);
  } catch (e) {}
  cur = await getB(hash);
  if (!cur) return;
  cur.lastRead = Date.now();
  cur.postits ||= [];
  await putB(cur);
  const buf = await rq(tx("files").get(hash));
  $("rd").classList.add("on");
  NoveliaStats.open();
  $("rd").classList.remove("full");
  $("ttl").textContent = cur.title;
  $("chapTop").textContent = cur.author;
  outer();
  book = ePub(buf);
  toc = [];
  book.loaded.navigation.then((n) => {
    (function w(it, l) {
      it.forEach((i) => {
        const s = book.spine.get(i.href);
        toc.push({ label: i.label.trim(), href: i.href, l, idx: s ? s.index : -1 });
        i.subitems && w(i.subitems, l + 1);
      });
    })(n.toc, 0);
  });
  book.spine.hooks.serialize.register((o, s) => {
    s.output = String(s.output || o)
      .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "");
  });
  old = { ...S };
  $("ribbon").classList.remove("on");
  await build(cur.cfi);
  refreshTrack();
  if (touchy && !localStorage.noveliaTips) {
    localStorage.noveliaTips = 1;
    setTimeout(() => msg(t("tips")), 900);
  }
  const bk = book;
  bk.ready.then(() =>
    setTimeout(
      () =>
        book === bk &&
        bk.locations.generate(1500).then(() => {
          if (book !== bk) return;
          report();
          refreshTrack();
          if ($("shToc").classList.contains("on")) list();
        }),
      1200,
    ),
  );
}
const toggleBars = () => $("rd").classList.toggle("full");
function build(cfi) {
  anchor = cfi || null;
  if (rend) {
    try {
      rend.destroy();
    } catch (e) {}
    $("viewer").innerHTML = "";
  }
  const sc = S.flow === "scrolled";
  $("rd").classList.toggle("scrolled", sc);
  rend = book.renderTo(
    "viewer",
    sc
      ? {
          manager: "continuous",
          flow: "scrolled",
          width: "100%",
          height: "100%",
          allowScriptedContent: true,
        }
      : {
          manager: "default",
          flow: "paginated",
          width: "100%",
          height: "100%",
          allowScriptedContent: true,
          spread: "none",
          gap: Math.round(S.margin * 2),
        },
  );

  if (sc) {
    const disp = rend.display.bind(rend);
    rend.display = (x) =>
      disp(x).then((r) => {
        pin(x);
        if (S.focus) {
          focusAt = null;
          setTimeout(() => focusStep(0), 120);
        }
        return r;
      });
  }
  rend.hooks.content.register((c) => {
    styleC(c);
    gestures(c);
    imgMenu(c);
    ["wheel", "touchstart", "mousedown", "keydown"].forEach((e) =>
      c.document.addEventListener(e, unpin, { passive: true }),
    );
    c.document.addEventListener("wheel", focusWheel, { passive: false });
    c.document.addEventListener("wheel", (e) => S.flow === "scrolled" && window.smoothWheel?.(e, rend?.manager?.container), { passive: false });
  });
  rend.on("relocated", (l) => {
    if (l.start.cfi !== loc?.start.cfi) {
      hideSel();
      hideImg();
    }
    loc = l;
    NoveliaStats.turn(l);
    report();
  });
  rend.on("selected", onSel);
  rend.on("click", (e) => {
    NoveliaStats.act();
    if (postit.isOpen) return;
    const w = e.view;
    if (String(w?.getSelection?.() || "")) return;
    if (sel.style.display === "flex") {
      hideSel();
      return;
    }
    if ($("imgm").style.display === "block") {
      hideImg();
      return;
    }
    if (Date.now() - G.at < 450) return;
    if (e.target.closest?.("a")) return;
    if (voice.on) return;
    const x = (w.frameElement.getBoundingClientRect().left + e.clientX) / innerWidth;
    if (S.flow !== "scrolled" && x < 0.25) turn(-1);
    else if (S.flow !== "scrolled" && x > 0.75) turn(1);
    else toggleBars();
  });
  rend.on("keydown", keys);
  cur.highlights.filter((h) => !h.deleted).forEach(drawHl);
  postit.draw();
  return rend.display(cfi || undefined);
}

let pinX = null,
  pinF = 0;
function pin(x) {
  pinX = x;
  cancelAnimationFrame(pinF);
  const end = Date.now() + 2500;
  const step = () => {
    if (pinX !== x) return;
    if (Date.now() > end) {
      pinX = null;
      return;
    }
    place(x);
    pinF = requestAnimationFrame(step);
  };
  step();
}
const unpin = () => {
  autoHold = performance.now() + 1500;
  pinX = null;
  cancelAnimationFrame(pinF);
};
["wheel", "touchstart", "mousedown", "keydown"].forEach((e) =>
  $("viewer").addEventListener(e, unpin, { capture: true, passive: true }),
);
$("viewer").addEventListener("wheel", focusWheel, { capture: true, passive: false });

function place(x) {
  const m = rend?.manager,
    sec = x && book?.spine.get(x),
    v = sec && m?.views.find(sec);
  if (!v) return;
  let top = 0;
  try {
    if (/#|^epubcfi\(/.test(x)) top = v.locationOf(x).top || 0;
  } catch (e) {}
  const o = v.element.offsetTop,
    want = Math.max(o + 1, o + top - 4);
  if (Math.abs(m.container.scrollTop - want) > 1) m.container.scrollTop = want;
}
function keys(e) {
  if (e.key === "Escape" && !$("bk3").hidden) return b3close();
  if (!rend || !$("rd").classList.contains("on")) return;
  const pg = S.flow !== "scrolled";
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && focusStep(e.key === "ArrowUp" ? -1 : 1))
    return e.preventDefault();
  if (e.key === "ArrowRight" || e.key === "PageDown") pg ? turn(1) : rend.next();
  if (e.key === "ArrowLeft" || e.key === "PageUp") pg ? turn(-1) : rend.prev();
  if (e.key === "Escape") {
    if (document.querySelector(".sheet.on")) show(null);
    else if ($("imgm").style.display === "block") hideImg();
    else $("bBack").click();
  }
}
addEventListener("keydown", keys);

let imgSrc = null;
function imgMenu(c) {
  const d = c.document;
  const srcOf = (im) =>
    im.localName === "image"
      ? im.getAttribute("href") || im.getAttributeNS("http://www.w3.org/1999/xlink", "href")
      : im.currentSrc || im.src;
  const showAt = (im, x, y) => {
    const f = d.defaultView.frameElement.getBoundingClientRect();
    imgSrc = { src: srcOf(im), el: im };
    const m = $("imgm");
    m.style.display = "block";
    m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, f.left + x)) + "px";
    m.style.top = Math.max(8, Math.min(innerHeight - m.offsetHeight - 8, f.top + y)) + "px";
    G.at = Date.now();
  };
  d.addEventListener("contextmenu", (e) => {
    const im = e.target.closest?.("img,image");
    if (!im) return;
    e.preventDefault();
    showAt(im, e.clientX, e.clientY);
  });
  let lp = null;
  d.addEventListener(
    "touchstart",
    (e) => {
      const im = e.target.closest?.("img,image");
      if (!im || e.touches.length !== 1) return;
      const p = e.touches[0];
      lp = setTimeout(() => {
        lp = null;
        navigator.vibrate?.(15);
        showAt(im, p.clientX, p.clientY);
      }, 600);
    },
    { passive: true },
  );
  ["touchmove", "touchend", "touchcancel"].forEach((x) =>
    d.addEventListener(
      x,
      () => {
        if (lp) {
          clearTimeout(lp);
          lp = null;
        }
      },
      { passive: true },
    ),
  );
}
function hideImg() {
  $("imgm").style.display = "none";
  imgSrc = null;
}
$("imgCover").onclick = async () => {
  const s = imgSrc;
  hideImg();
  if (!s || !cur) return;
  try {
    let img;
    try {
      img = await loadImg(s.src);
    } catch (e) {
      img = s.el.localName === "img" ? s.el : null;
    }
    if (!img) throw new Error("img");
    await setCover(cur.hash, await toBlob(img));
    msg(t("coverSet"));
  } catch (x) {
    msg(t("badImage"));
  }
};
addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#imgm")) hideImg();
});

const G = { at: 0 },
  touchy = matchMedia("(hover:none)").matches;

function turn(dir, animate = !matchMedia("(prefers-reduced-motion:reduce)").matches, fromDrag) {
  const V = $("viewer"),
    W = V.clientWidth || innerWidth,
    go = () => (dir > 0 ? rend.next() : rend.prev());
  if (!animate) {
    V.style.transform = "";
    return go();
  }
  V.style.transition = "transform .18s ease-in";
  V.style.transform = `translateX(${-dir * W * (fromDrag ? 1 : 0.25)}px)`;
  V.style.opacity = fromDrag ? "" : ".4";
  setTimeout(async () => {
    try {
      await go();
    } catch (e) {}
    V.style.transition = "none";
    V.style.transform = `translateX(${dir * W * 0.25}px)`;
    V.style.opacity = ".4";
    void V.offsetWidth;
    V.style.transition = "transform .24s cubic-bezier(.2,.8,.2,1),opacity .2s";
    V.style.transform = "";
    V.style.opacity = "";
  }, 170);
}
function cancelDrag() {
  const V = $("viewer");
  V.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)";
  V.style.transform = "";
}
function pinchTip(n) {
  const p = $("pinch");
  if (n == null) {
    p.classList.remove("on");
    return;
  }
  p.textContent = "Aa  " + n + " px";
  p.classList.add("on");
}
function gestures(c) {
  const d = c.document,
    V = $("viewer");
  let s = null;
  d.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 2) {
        const [a, b] = e.touches;
        if (s && s.mode === "h") cancelDrag();
        s = {
          pinch: 1,
          d0: Math.hypot(a.screenX - b.screenX, a.screenY - b.screenY) || 1,
          size: S.size,
        };
        return;
      }
      if (e.touches.length !== 1) {
        s = null;
        return;
      }
      const p = e.touches[0];
      s = { x: p.screenX, y: p.screenY, t: Date.now(), mode: null, dx: 0, dy: 0 };
    },
    { passive: true },
  );
  d.addEventListener(
    "touchmove",
    (e) => {
      if (!s) return;
      if (s.pinch) {
        if (e.touches.length < 2) return;
        const [a, b] = e.touches,
          r = Math.hypot(a.screenX - b.screenX, a.screenY - b.screenY) / s.d0;
        s.n = Math.max(12, Math.min(40, Math.round(s.size * (1 + (r - 1) * 0.45))));
        pinchTip(s.n);
        if (e.cancelable) e.preventDefault();
        return;
      }
      const p = e.touches[0],
        dx = p.screenX - s.x,
        dy = p.screenY - s.y;
      if (S.focus && S.flow === "scrolled" && !String(c.window.getSelection() || "")) {
        if (e.cancelable) e.preventDefault();
        s.mode = "f";
        s.dx = dx;
        s.dy = dy;
        return;
      }
      if (!s.mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (String(c.window.getSelection() || "") || S.flow !== "paginated") {
          s = null;
          return;
        }
        s.mode = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      }
      if (e.cancelable) e.preventDefault();
      if (s.mode === "h") {
        s.dx = dx;
        V.style.transition = "none";
        V.style.transform = `translateX(${dx}px)`;
      } else s.dy = dy;
    },
    { passive: false },
  );
  d.addEventListener(
    "touchend",
    (e) => {
      if (!s || e.touches.length) return;
      const g = s;
      s = null;
      if (g.pinch) {
        pinchTip(null);
        G.at = Date.now();
        if (g.n && g.n !== S.size) {
          S.size = g.n;
          ctl();
          setS();
        }
        return;
      }
      if (g.mode === "f") {
        if (Math.max(Math.abs(g.dx), Math.abs(g.dy)) > 10) G.at = Date.now();
        if (Math.abs(g.dy) > 30 && Math.abs(g.dy) > Math.abs(g.dx)) focusStep(g.dy < 0 ? 1 : -1);
        return;
      }
      if (g.mode === "h") {
        G.at = Date.now();
        const v = Math.abs(g.dx) / Math.max(1, Date.now() - g.t);
        if (Math.abs(g.dx) > 70 || (v > 0.35 && Math.abs(g.dx) > 25))
          turn(g.dx < 0 ? 1 : -1, true, true);
        else cancelDrag();
      } else if (g.mode === "v") {
        G.at = Date.now();
        if (g.dy < -70) {
          tab = "notes";
          show("shToc");
          list();
        } else if (g.dy > 70) toggleBars();
      }
    },
    { passive: true },
  );
  d.addEventListener(
    "touchcancel",
    () => {
      if (s && s.mode === "h") cancelDrag();
      s = null;
      pinchTip(null);
    },
    { passive: true },
  );
}

document.querySelectorAll(".sheet").forEach((sh) => {
  let y0 = null,
    dy = 0;
  sh.addEventListener(
    "touchstart",
    (e) => {
      y0 =
        (sh.scrollTop <= 0 || e.target.closest(".grab")) &&
        !e.target.closest("input,select,textarea,.fn-map,.seg")
          ? e.touches[0].clientY
          : null;
      dy = 0;
    },
    { passive: true },
  );
  sh.addEventListener(
    "touchmove",
    (e) => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy <= 0) {
        sh.style.transition = "";
        sh.style.removeProperty("--dy");
        return;
      }
      if (e.cancelable) e.preventDefault();
      sh.style.transition = "none";
      sh.style.setProperty("--dy", dy + "px");
    },
    { passive: false },
  );
  sh.addEventListener(
    "touchend",
    () => {
      if (y0 == null) return;
      y0 = null;
      sh.style.transition = "";
      sh.style.removeProperty("--dy");
      if (dy > 90) show(null);
    },
    { passive: true },
  );
});

(() => {
  const L = $("lib"),
    P = $("ptr");
  let y0 = null,
    dy = 0;
  L.addEventListener(
    "touchstart",
    (e) => {
      y0 = L.scrollTop <= 0 && dav ? e.touches[0].clientY : null;
      dy = 0;
    },
    { passive: true },
  );
  L.addEventListener(
    "touchmove",
    (e) => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy < 0) {
        y0 = null;
        P.style.cssText = "";
        return;
      }
      P.style.transition = "none";
      P.style.opacity = Math.min(1, dy / 90);
      P.style.transform = `translate(-50%,${Math.min(dy * 0.55, 70) - 50}px) rotate(${dy * 2.5}deg)`;
    },
    { passive: true },
  );
  L.addEventListener(
    "touchend",
    async () => {
      if (y0 == null) return;
      y0 = null;
      P.style.transition = "";
      if (dy > 90) {
        P.classList.add("busy");
        P.style.transform = "translate(-50%,16px)";
        navigator.vibrate?.(10);
        try {
          await dav.syncAll();
          render();
          msg(t("synced"));
        } catch (e) {
          msg(t("syncFail"));
        }
        P.classList.remove("busy");
      }
      P.style.transform = "";
      P.style.opacity = "";
    },
    { passive: true },
  );
})();
let anchor = null;
const cmp = (a, b) => new ePub.CFI().compare(a, b),
  inPage = (c, l) => cmp(c, l.start.cfi) >= 0 && cmp(c, l.end.cfi) <= 0;
function report() {
  if (!loc) return;
  pct = book.locations.total > 0 ? book.locations.percentageFromCfi(loc.start.cfi) : null;
  const sec = book.spine.get(loc.start.href);
  chapter = "";
  toc.forEach((x) => {
    if (sec && x.idx >= 0 && x.idx <= sec.index) chapter = x.label;
  });
  $("chap").textContent = chapter;
  $("chapTop").textContent = chapter || cur.author;
  const page = Math.max(book.locations.locationFromCfi(loc.start.cfi), 0) + 1;
  $("pct").textContent =
    pct == null ? "" : page + " / " + (book.locations.total + 1) + " · " + pctS(pct);
  setPct(pct);

  if (!(anchor && inPage(anchor, loc))) {
    anchor = null;
    cur.cfi = loc.start.cfi;
    cur.posUpdated = now();
  }
  if (pct != null) {
    if ((cur.progress || 0) <= 0.98 && pct > 0.98) askRate(cur);
    cur.progress = pct;
  }
  const on = cur.bookmarks.some((b) => !b.deleted && inPage(b.cfi, loc));
  $("bBm").classList.toggle("on", on);
  $("bBm").innerHTML = ico(on ? "bmf" : "bm");
  $("ribbon").classList.toggle("on", on);
  putB(cur);
  pushSoon();
  presence(page, book.locations.total + 1);
  if ($("shToc").classList.contains("on")) list();
}
const pres = { hash: null, start: 0, cover: "", n: null };
const DISCORD_LOGO =
  "https://cdn.discordapp.com/app-icons/1580960946778669128/13fe560c826202d5b7a96ea5dabceaca.png?size=512";
async function presence(page, total) {
  const D = window.noveliaDesktop;
  if (!D?.discord) return;
  if (!S.discord || !cur) {
    const had = pres.hash;
    pres.hash = null;
    D.presence(
      S.discord && pres.n != null
        ? {
            title: t("discordHome"),
            author: tn(pres.n, "books1", "booksN"),
            page: t("discordDay", { d: NoveliaStats.widgets().stats.t }),
            cover: DISCORD_LOGO,
          }
        : null,
    );
    if (had) dav?.presenceCover(null).catch(() => {});
    return;
  }
  const b = cur;
  const send = () =>
    S.discord &&
    cur === b &&
    D.presence({
      title: b.title || t("untitled"),
      author: b.author || "",
      page: pres.page,
      start: pres.start,
      cover: pres.cover,
    });
  pres.page = total > 1 ? t("discordPage", { n: page, m: total }) : "";
  if (pres.hash !== b.hash) {
    Object.assign(pres, { hash: b.hash, start: Date.now(), cover: "" });
    const c = curCover(b);
    if (dav && c)
      try {
        const im = await createImageBitmap(c),
          k = Math.min(1, 512 / Math.max(im.width, im.height)),
          cv = document.createElement("canvas");
        cv.width = im.width * k;
        cv.height = im.height * k;
        cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
        const bl = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.8)),
          u = (await dav.presenceCover(bl)).url;
        if (pres.hash === b.hash) pres.cover = u;
      } catch (e) {}
  }
  send();
}
setInterval(() => cur || presence(), 60000);
$("nudgeRow").hidden = !window.NoveliaAndroid?.setNudge;
$("nudge").checked = nudgeOn();
$("nudge").onchange = (e) => {
  localStorage.noveliaNudge = e.target.checked ? "1" : "0";
  nudge(true);
};
window.onNudgeDenied = () => {
  localStorage.noveliaNudge = "0";
  $("nudge").checked = false;
  nudge(false);
  msg(t("nudgeDenied"));
};
$("dcGroup").hidden = !window.noveliaDesktop?.discord;
$("discord").onchange = (e) => {
  S.discord = e.target.checked;
  save();
  if (rend && S.discord) report();
  else presence();
};
let setPct = () => {};
function refreshTrack() {
  if (!book || !cur) return;
  setPct = NoveliaNotes.track($("track"), {
    book,
    highlights: cur.highlights.filter((h) => !h.deleted),
    bookmarks: cur.bookmarks.filter((b) => !b.deleted),
    go: (x) => rend.display(x),
  });
  setPct(pct);
}
$("bBm").onclick = () => {
  if (!loc) return;
  const ins = cur.bookmarks.filter((b) => !b.deleted && inPage(b.cfi, loc)),
    n = now();
  if (ins.length)
    ins.forEach((b) => {
      b.deleted = 1;
      b.updated = n;
    });
  else
    cur.bookmarks.push({
      cfi: loc.start.cfi,
      label: (chapter || t("bookmark")) + (pct == null ? "" : " — " + pctS(pct)),
      created: n,
      updated: n,
      deleted: 0,
    });
  report();
  refreshTrack();
  navigator.vibrate?.(10);
  msg(ins.length ? t("bmRemoved") : t("bmAdded"));
};

const sel = $("sel");
Object.entries(COLORS).forEach(([n, h]) => {
  const b = document.createElement("button");
  b.style.background = h;
  b.title = n;
  b.onclick = () => {
    if (pending) addHl(pending.cfi, n, pending.text);
    hideSel();
  };
  sel.append(b);
});
const del = document.createElement("button");
del.className = "x";
del.innerHTML = ico("trash");
del.title = t("delHl");
del.onclick = () => {
  if (pending) rmHl(pending.cfi);
  hideSel();
};
sel.append(del);
const selPin = document.createElement("button");
selPin.className = "x";
selPin.innerHTML = ico("note");
selPin.title = t("postitT");
selPin.onclick = () => {
  const p = pending,
    r = sel.getBoundingClientRect();
  hideSel();
  if (p) {
    rend.getContents().forEach((c) => c.window.getSelection().removeAllRanges());
    postit.add(r.left, r.bottom + 6);
  }
};
sel.append(selPin);
const selLook = document.createElement("button");
selLook.className = "x";
selLook.innerHTML = ico("search");
selLook.title = t("lookT");
selLook.setAttribute("aria-label", t("lookT"));
selLook.onclick = () => pending?.text && look(pending.text);
sel.append(selLook);
let lookN = 0;
function lookSenses(html, lang) {
  const d = new DOMParser().parseFromString(html, "text/html"),
    secs = [...d.querySelectorAll("section")].filter((s) => s.querySelector(":scope > h2"));
  let name = "";
  try {
    name = new Intl.DisplayNames([LANG], { type: "language" }).of(lang).toLowerCase();
  } catch (e) {}
  const sec =
    secs.find((s) => s.querySelector("h2").textContent.trim().toLowerCase() === name) || secs[0];
  const out = [];
  for (const ol of sec?.querySelectorAll("ol") || []) {
    if (ol.closest("li") || /references/.test(ol.className)) continue;
    const items = [...ol.children]
      .map((li) => {
        li.querySelectorAll("ul,ol,dl,style,sup").forEach((x) => x.remove());
        return li.textContent.replace(/\s+/g, " ").trim();
      })
      .filter(Boolean)
      .slice(0, 5);
    const head = ol.closest("section")?.querySelector("h3,h4,h5")?.textContent.trim() || "";
    if (items.length && out.push({ head, items }) === 3) break;
  }
  return out;
}
async function look(text) {
  const n = ++lookN,
    q = text.slice(0, 500),
    from = String(book?.package?.metadata?.language || book?.packaging?.metadata?.language || "")
      .slice(0, 2)
      .toLowerCase(),
    out = $("lkOut"),
    put = (tag, txt, cls) => {
      const e = document.createElement(tag);
      e.textContent = txt;
      if (cls) e.className = cls;
      out.append(e);
      return e;
    };
  $("lkQ").textContent = q.length > 120 ? q.slice(0, 120) + "…" : q;
  $("lkWiki").href = `https://${LANG}.wiktionary.org/wiki/` + encodeURIComponent(q);
  $("lkWiki").hidden = q.split(/\s+/).length > 3;
  $("lkWeb").href =
    `https://translate.google.com/?sl=auto&tl=${LANG}&op=translate&text=` + encodeURIComponent(q);
  out.textContent = "";
  put("p", t(dav ? "lookWait" : "lookLogin"), "mut");
  show("shLook");
  if (!dav) return;
  let r = null;
  try {
    r = await dav.lookup({ q, ui: LANG, from });
  } catch (e) {}
  if (n !== lookN) return;
  out.textContent = "";
  if (!r) return put("p", t("lookFail"), "mut");
  const senses = r.def ? lookSenses(r.def.html, from || LANG) : [],
    plain = (h) => new DOMParser().parseFromString(h, "text/html").body.textContent.trim();
  if (senses.length) {
    put("div", t("lookDef"), "lbl");
    $("lkWiki").href = `https://${LANG}.wiktionary.org/wiki/` + encodeURIComponent(r.def.word);
    for (const s of senses) {
      put("b", s.head);
      const ol = put("ol", "");
      for (const x of s.items) ol.append(Object.assign(document.createElement("li"), { textContent: x }));
    }
  }
  const tr = r.tr && plain(r.tr.text);
  if (tr) {
    put("div", `${t("lookTr")} (${r.tr.to})`, "lbl");
    put("p", tr);
  }
  if (!senses.length && !tr) put("p", t("lookNone"), "mut");
}
function showSel(x, y, d) {
  pending = d;
  del.style.display = d.text ? "none" : "grid";
  selPin.style.display = selLook.style.display = d.text ? "grid" : "none";
  sel.style.display = "flex";
  sel.style.left =
    Math.max(8, Math.min(innerWidth - sel.offsetWidth - 8, x - sel.offsetWidth / 2)) + "px";
  sel.style.top = Math.max(70, Math.min(innerHeight - sel.offsetHeight - 16, y + 14)) + "px";
}
function hideSel() {
  sel.style.display = "none";
  pending = null;
}
function onSel(cfi, c) {
  const r = c.range(cfi),
    s = r.toString().trim();
  if (!s) return;
  const q = r.getBoundingClientRect(),
    f = c.document.defaultView.frameElement.getBoundingClientRect();
  showSel(f.left + q.left + q.width / 2, f.top + q.bottom, { cfi, text: s });
}
function drawHl(h) {
  rend.annotations.highlight(
    h.cfi,
    {},
    (e) => {
      const q = e.currentTarget.getBoundingClientRect();
      showSel(q.left + q.width / 2, q.bottom, { cfi: h.cfi });
    },
    "hl",
    { fill: COLORS[h.color] || h.color, "fill-opacity": "0.4", "mix-blend-mode": "multiply" },
  );
}
function addHl(cfi, color, text) {
  const n = now();
  let h = cur.highlights.find((x) => x.cfi === cfi);
  if (h) {
    try {
      rend.annotations.remove(cfi, "highlight");
    } catch (e) {}
    Object.assign(h, { color, text, deleted: 0, updated: n });
  } else cur.highlights.push((h = { cfi, color, text, created: n, updated: n, deleted: 0 }));
  drawHl(h);
  putB(cur);
  pushSoon();
  refreshTrack();
  rend.getContents().forEach((c) => c.window.getSelection().removeAllRanges());
}
function rmHl(cfi) {
  const h = cur.highlights.find((x) => x.cfi === cfi);
  if (!h) return;
  h.deleted = 1;
  h.updated = now();
  try {
    rend.annotations.remove(cfi, "highlight");
  } catch (e) {}
  putB(cur);
  pushSoon();
  refreshTrack();
}

const sheets = [
  "shDeco",
  "shFilt",
  "shSpine",
  "shSet",
  "shToc",
  "shCfg",
  "shMfa",
  "shAuth",
  "shBook",
  "shPick",
  "shCol",
  "shAsk",
  "shRate",
  "shMobile",
  "shShare",
  "shLr",
  "shLook",
];
function show(id) {
  hideSel?.();
  const opening = id && !$(id).classList.contains("on");
  sheets.forEach((s) => $(s).classList.toggle("on", opening && s === id));
  $("scrim").classList.toggle("on", !!opening);
}
if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
  document.documentElement.classList.add("phone");

$("mobileUrl").textContent = location.host + "/app";
fetch("mobile.json")
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => {
    if (j?.url) $("mobileUrl").textContent = j.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  })
  .catch(() => {});
$("mobileFab").onclick = async () => {
  const im = $("mobileQr"),
    j = dav && (await dav.qr().catch(() => null));
  im.src = j?.qr || "qr.svg?v=2";
  $("mobileQrIn").hidden = !j?.qr;
  show("shMobile");
};
$("mobileOk").onclick = () => show(null);
$("scrim").onclick = () => {
  if (askCb) {
    $("askNo").click();
    return;
  }
  show(null);
};
const openLook = (home) => {
  $("shSet").classList.toggle("home", home);
  ctl();
  show("shSet");
};
$("bSet").onclick = () => openLook(false);
$("bLook").onclick = () => openLook(true);
$("bToc").onclick = () => {
  show("shToc");
  list();
};
$("bCfg").onclick = () => {
  show("shCfg");
  if (dav) {
    loadProfile().catch(() => {});
    loadSessions();
    loadShares();
    loadPasskeys();
    loadMfaApps();
  }
};
function list() {
  const L = $("list");
  if (!cur || !book) {
    L.innerHTML = "";
    return;
  }
  const sh = $("shToc"),
    keep = sh.scrollTop;
  NoveliaNotes.render(L, {
    book,
    title: cur.title,
    tab,
    toc: toc.map((x) => ({ label: x.label, href: x.href, level: x.l, idx: x.idx })),
    bookmarks: cur.bookmarks.filter((b) => !b.deleted),
    highlights: cur.highlights.filter((h) => !h.deleted),
    cur: { cfi: loc && loc.start.cfi, pct },
    go: (x) => {
      rend.display(x);
      show(null);
    },
    delBm: (cfi) => {
      const b = cur.bookmarks.find((x) => x.cfi === cfi);
      if (b) {
        b.deleted = 1;
        b.updated = now();
      }
      report();
      refreshTrack();
      list();
      msg(t("bmRemoved"));
    },
    delHl: (cfi) => {
      rmHl(cfi);
      list();
    },
    postits: cur.postits.filter((n) => !n.deleted),
    openPostit: (key, at) => {
      show(null);
      rend.display(at).then(() => setTimeout(() => postit.open(key), 300));
    },
    postitsHidden: ptHidden(),
    togglePostits: () => {
      localStorage.noveliaPtHide = ptHidden() ? "0" : "1";
      postit.draw();
      list();
    },
    recolor: (cfi, c) => {
      const h = cur.highlights.find((x) => x.cfi === cfi);
      if (h) addHl(cfi, c, h.text);
      list();
    },
    copy: (s, m) => {
      (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(
        () => msg(m || t("copied")),
        () => msg(t("copyFail")),
      );
    },
    onTab: (x) => {
      tab = x;
      list();
      sh.scrollTop = 0;
    },
  });
  sh.scrollTop = keep;
}
async function closeBook() {
  autoRun(false);
  NoveliaStats.close();
  voice.stop();
  postit.clear();
  show(null);
  hideSel();
  hideImg();
  $("track").innerHTML = "";
  setPct = () => {};
  try {
    rend.destroy();
    book.destroy();
  } catch (e) {}
  rend = book = loc = null;
  $("rd").classList.remove("on");
  clearTimeout(pushT);
  try {
    await dav?.push(cur);
  } catch (e) {}
  cur = null;
  presence();
  render();
}
$("bBack").onclick = closeBook;

const DS = () => jget("noveliaDraftSync", {}),
  dsSet = (id, v) => {
    const m = DS();
    m[id] = v;
    localStorage.noveliaDraftSync = JSON.stringify(m);
  };

const drQ = {},
  drT = {};
const queueDraft = (id) =>
  (drQ[id] = (drQ[id] || Promise.resolve()).catch(() => {}).then(() => dav && dav.pushDraft(id)));
function draftChanged(id) {
  if (!dav) return Promise.resolve(null);
  return new Promise((ok) => {
    const q = drT[id] || (drT[id] = { cbs: [] });
    q.cbs.push(ok);
    clearTimeout(q.t);
    q.t = setTimeout(() => {
      delete drT[id];
      queueDraft(id)
        .then(
          () => true,
          () => false,
        )
        .then((r) => q.cbs.forEach((f) => f(r)));
    }, 2000);
  });
}
const SNAPS = 20;
const writer = NoveliaWriter.mount($("wr"), {
  lang: LANG,
  msg,
  close: () => {
    writer.hide();
    render();
  },
  store: {
    list: allD,
    get: getD,
    put: putD,

    async snap(d) {
      const ix = () => tx("snaps", "readwrite").index("id"),
        keys = await rq(ix().getAllKeys(d.id)),
        last = keys.length ? await rq(tx("snaps").get(keys[keys.length - 1])) : null,
        st = NoveliaWriter.stamp(d);
      if (last && last.stamp === st) return;
      await rq(
        tx("snaps", "readwrite").add({
          id: d.id,
          at: Date.now(),
          stamp: st,
          d: JSON.parse(JSON.stringify(d)),
        }),
      );
      for (const k of keys.slice(0, Math.max(0, keys.length + 1 - SNAPS)))
        await rq(tx("snaps", "readwrite").delete(k));
    },
    snaps: async (id) => (await rq(tx("snaps").index("id").getAll(id))).reverse(),
  },
  changed: draftChanged,
  async exportFile(blob, name) {
    const f = new File([blob], name, { type: "application/epub+zip" });
    if (
      document.documentElement.classList.contains("phone") &&
      navigator.canShare?.({ files: [f] })
    ) {
      try {
        await navigator.share({ files: [f], title: name });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    msg(t("epubSaved"));
  },

  async toLibrary(blob, id) {
    const map = jget("noveliaDraftLib", {}),
      prev = map[id],
      h = await addBuf(await blob.arrayBuffer());
    if (prev && prev !== h) {
      const b = await getB(prev);
      if (b) {
        await delB(prev);
        try {
          await dav?.push(b, true);
        } catch (e) {}
      }
    }
    map[id] = h;
    localStorage.noveliaDraftLib = JSON.stringify(map);
    render();
    dav?.syncAll().catch(() => {});
    return h;
  },
});
$("bWrite").onclick = () => writer.show();

let VOICES = null;
const voice = NoveliaVoice.create({
  root: $("rd"),
  lang: LANG,
  get: () => ({ book, rend, title: cur?.title, author: cur?.author }),
  voices: async () => (dav ? VOICES || (VOICES = await dav.ttsVoices()) : null),
  speak: (v, s) => dav.tts(v, s),
  login: () => {
    $("bBack").click();
    show("shCfg");
  },
});
$("bVoice").onclick = () => voice.open();

const ptHidden = () => localStorage.noveliaPtHide === "1";

const postit = NoveliaPostit.create({
  root: $("view"),
  lang: LANG,
  get: () => ({ rend }),
  list: () => (cur ? cur.postits || (cur.postits = []) : []),
  save: () => {
    if (!cur) return;
    putB(cur);
    pushSoon();
    refreshTrack();
  },
  highlights: () => cur?.highlights || [],
  hidden: ptHidden,
  unhide: () => {
    localStorage.noveliaPtHide = "0";
  },
});
$("bPostit").onclick = () => {
  if (loc) postit.add();
};

$("bSet").addEventListener("click", () => {
  $("ptShow").checked = !ptHidden();
});
$("ptShow").onchange = (e) => {
  localStorage.noveliaPtHide = e.target.checked ? "0" : "1";
  postit.draw();
};

let dav = null,
  pushT;
const pushSoon = () => {
  if (!dav) return;
  clearTimeout(pushT);
  const b = cur;
  pushT = setTimeout(
    () =>
      dav
        .push(b)
        .then(() => refreshCur(false))
        .catch(() => {}),
    3000,
  );
};
async function refreshCur(follow) {
  if (!cur || !rend) return;
  const n = await getB(cur.hash);
  if (!n) return;
  const moved = follow && n.cfi && n.cfi !== cur.cfi && (n.posUpdated || 0) > (cur.posUpdated || 0);
  cur.highlights.forEach((h) => {
    try {
      rend.annotations.remove(h.cfi, "highlight");
    } catch (e) {}
  });
  Object.assign(cur, {
    title: n.title,
    nameUpdated: n.nameUpdated,
    reviewStars: n.reviewStars,
    reviewText: n.reviewText,
    reviewUpdated: n.reviewUpdated,
    bookmarks: n.bookmarks,
    highlights: n.highlights,
    postits: n.postits || [],
    customCover: n.customCover,
    coverCustom: n.coverCustom,
    coverUpdated: n.coverUpdated,
    coverSent: n.coverSent,
  });
  if (moved) Object.assign(cur, { cfi: n.cfi, progress: n.progress, posUpdated: n.posUpdated });
  cur.highlights.filter((h) => !h.deleted).forEach(drawHl);
  postit.draw();
  refreshTrack();
  if (moved) {
    anchor = n.cfi;
    rend.display(n.cfi);
    msg(t("resumedOther"));
  }
}
async function autoSync() {
  if (!dav || document.hidden) return;
  try {
    if (cur && rend) {
      clearTimeout(pushT);
      await dav.push(cur);
      await dav.settings();
      dav.stats().catch(() => {});
      await refreshCur(true);
    } else {
      await dav.syncAll();
      render();
    }
  } catch (e) {
    console.error(e);
  }
}
document.addEventListener("visibilitychange", autoSync);
setInterval(autoSync, 120000);
const merge = (l, rem) => {
  const m = new Map(l.map((x) => [x.cfi, x]));
  let ch = false;
  (rem || []).forEach((r) => {
    const x = m.get(r.cfi);
    if (!x || (x.updated || 0) < (r.updated || 0)) {
      m.set(r.cfi, { ...r, deleted: +!!r.deleted });
      ch = true;
    }
  });
  return [[...m.values()], ch];
};
function Api(c) {
  const base = (c.server || "").replace(/\/$/, ""),
    h = { Authorization: "Bearer " + c.token, "X-Novelia-Lang": LANG };
  const f = (p, o = {}) => fetch(base + p, { ...o, headers: { ...h, ...o.headers } });
  const jf = async (p, o) => {
    const r = await f(p, o);
    if (!r.ok) {
      let j = {};
      try {
        j = await r.json();
      } catch (e) {}
      const x = new Error(r.status);
      x.msg = j.error;
      x.code = j.code;
      if (r.status === 401 && j.code === "session") expired();
      throw x;
    }
    return r.json();
  };
  const P = (p, b, m = "POST") =>
    jf(p, {
      method: m,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b || {}),
    });
  return {
    list: () => jf("/api/books"),
    share: (hash, notes) => P(`/api/books/${hash}/share`, { notes }),
    shareInfo: (tok) => jf(`/api/shares/${encodeURIComponent(tok)}`),
    shareAccept: (tok) => P(`/api/shares/${encodeURIComponent(tok)}/accept`),
    async pullOne(hash) {
      const d = (await this.list()).find((x) => x.hash === hash);
      return d ? this.apply(hash, d) : false;
    },
    async apply(hash, d) {
      if (d.removed) {
        if (await getB(hash)) {
          await delB(hash);
          return true;
        }
        return false;
      }
      let b = await getB(hash);
      if (!b) {
        const r = await f(`/api/files/${hash}`);
        if (!r.ok) return false;
        await addBuf(await r.arrayBuffer());
        b = await getB(hash);
        if (!b) return false;
      }
      let ch = false;
      const p = d.position || {};
      if ((p.updated || 0) > (b.posUpdated || 0)) {
        Object.assign(b, { cfi: p.cfi || "", progress: p.progress || 0, posUpdated: p.updated });
        if (!p.cfi && !p.progress) delete b.lastRead;
        ch = true;
      }
      const nm = d.name || {};
      if ((nm.updated || 0) > (b.nameUpdated || 0) && nm.title) {
        Object.assign(b, { title: nm.title, nameUpdated: nm.updated });
        ch = true;
      }
      const rv = d.review || {};
      if ((rv.updated || 0) > (b.reviewUpdated || 0)) {
        Object.assign(b, {
          reviewStars: rv.stars || 0,
          reviewText: rv.text || "",
          reviewUpdated: rv.updated,
        });
        ch = true;
      }
      const fv = d.fav || {};
      if ((fv.updated || 0) > (b.favUpdated || 0)) {
        Object.assign(b, { fav: !!fv.on, favUpdated: fv.updated });
        ch = true;
      }
      const cv = d.cover || {};
      if ((cv.updated || 0) > (b.coverUpdated || 0)) {
        if (!cv.custom) {
          Object.assign(b, {
            customCover: null,
            coverCustom: false,
            coverUpdated: cv.updated,
            coverSent: true,
          });
          ch = true;
        } else {
          const r = await f(`/api/covers/${hash}`);
          if (r.ok) {
            Object.assign(b, {
              customCover: await r.blob(),
              coverCustom: true,
              coverUpdated: cv.updated,
              coverSent: true,
            });
            ch = true;
          }
        }
      }
      const [bm, c1] = merge(b.bookmarks, d.bookmarks),
        [hl, c2] = merge(b.highlights, d.highlights),
        [pt, c3] = merge(b.postits || [], d.postits || []);
      b.bookmarks = bm;
      b.highlights = hl;
      b.postits = pt;
      if (ch || c1 || c2 || c3) {
        await putB(b);
        return true;
      }
      return false;
    },
    async push(b, removed) {
      if (!b) return;
      const hash = b.hash,
        J = { "Content-Type": "application/json" };
      if (removed) {
        await f(`/api/books/${hash}`, {
          method: "PUT",
          headers: J,
          body: JSON.stringify({ removed: now() }),
        });
        return;
      }
      const m = await jf(`/api/books/${hash}`, {
        method: "PUT",
        headers: J,
        body: JSON.stringify({
          title: b.title,
          author: b.author,
          name: { title: b.nameUpdated ? b.title : "", updated: b.nameUpdated || 0 },
          review: {
            stars: b.reviewStars || 0,
            text: b.reviewText || "",
            updated: b.reviewUpdated || 0,
          },
          fav: { on: !!b.fav, updated: b.favUpdated || 0 },
          position: { cfi: b.cfi, progress: b.progress || 0, updated: b.posUpdated || 0 },
          cover: { updated: b.coverUpdated || 0, custom: !!b.coverCustom },
          bookmarks: b.bookmarks,
          highlights: b.highlights,
          postits: b.postits || [],
        }),
      });
      if (b.coverCustom && b.customCover && !b.coverSent) {
        const r = await f(`/api/covers/${hash}`, {
          method: "PUT",
          headers: { "Content-Type": b.customCover.type || "image/jpeg" },
          body: b.customCover,
        });
        if (r.ok) {
          b.coverSent = true;
          const x = await getB(hash);
          if (x && x.coverUpdated === b.coverUpdated) {
            x.coverSent = true;
            await putB(x);
          }
        }
      }
      await this.apply(hash, m);
      if ((await f(`/api/files/${hash}`, { method: "HEAD" })).status === 404)
        await f(`/api/files/${hash}`, {
          method: "PUT",
          headers: { "Content-Type": "application/epub+zip" },
          body: await rq(tx("files").get(hash)),
        });
    },

    async settings() {
      const keys = synced(),
        mine = {};
      keys.forEach((k) => (mine[k] = S[k]));
      const r = await jf("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: mine, updated: S.updated || 0 }),
      });
      const diff = keys.some((k) => k in r.settings && r.settings[k] !== S[k]);
      if ((r.updated || 0) >= (S.updated || 0) && diff) {
        keys.forEach((k) => {
          if (k in r.settings) S[k] = r.settings[k];
        });
        S.updated = r.updated || 0;
        ctl();
        setS(true);
        return true;
      }
      return false;
    },
    async pullKeys(keys) {
      const r = await jf("/api/settings");
      let ch = false;
      keys.forEach((k) => {
        if (k in r.settings && r.settings[k] !== S[k]) {
          S[k] = r.settings[k];
          ch = true;
        }
      });
      if (ch) {
        ctl();
        setS(true);
      }
    },

    async collections() {
      const r = await P("/api/collections", { collections: COLS }, "PUT");
      const before = JSON.stringify(COLS);
      COLS = r;
      localStorage.noveliaCols = JSON.stringify(COLS);
      return JSON.stringify(r) !== before;
    },

    async rack() {
      const before = JSON.stringify(RACK),
        upd = new Map(RACK.map((x) => [x.id, x.updated])),
        r = await P("/api/shelf", { items: RACK }, "PUT");

      const late = RACK.filter((x) => upd.get(x.id) !== x.updated);
      RACK = r;
      for (const x of late) {
        const i = RACK.findIndex((y) => y.id === x.id);
        if (i < 0) RACK.push(x);
        else if ((RACK[i].updated || 0) <= x.updated) RACK[i] = x;
      }
      localStorage.noveliaRack = JSON.stringify(RACK);
      if (late.length) saveRack();
      let ch = JSON.stringify(r) !== before;
      const at = spMap("noveliaSpineAt"),
        sent = spMap("noveliaSpineSent");
      for (const x of RACK)
        for (const fc of FACES) {
          const id = fkey(x.id, fc),
            ts = x[fc] || 0,
            u = `/api/spines/${x.id}${fc === "spine" ? "" : "?face=" + fc}`;
          if (x.deleted || !ts) {
            if (at[id]) {
              await delSp(id);
              spSet("noveliaSpineAt", id, 0);
              dropUrl(id);
              ch = true;
            }
            continue;
          }
          if (at[id] === ts) {
            if (sent[id] !== ts) {
              const b = await getSp(id);
              if (b) {
                const q = await f(u, {
                  method: "PUT",
                  headers: { "Content-Type": b.type || "image/jpeg" },
                  body: b,
                });
                if (q.ok) spSet("noveliaSpineSent", id, ts);
              }
            }
          } else {
            const q = await f(u);
            if (q.ok) {
              await putSp(id, await q.blob());
              spSet("noveliaSpineAt", id, ts);
              spSet("noveliaSpineSent", id, ts);
              dropUrl(id);
              ch = true;
            }
          }
        }
      const mat = spMap("noveliaModelAt"),
        ms = spMap("noveliaModelSent");
      for (const x of RACK) {
        if (x.kind !== "deco") continue;
        const ts = x.model || 0;
        if (x.deleted || !ts) {
          if (mat[x.id]) {
            await delSp(x.id + ".glb");
            spSet("noveliaModelAt", x.id, 0);
            spSet("noveliaModelSent", x.id, 0);
          }
          continue;
        }
        if (mat[x.id] === ts && ms[x.id] !== ts) {
          const b = await getSp(x.id + ".glb");
          if (b) {
            const q = await f("/api/models/" + x.id, {
              method: "PUT",
              headers: { "Content-Type": "model/gltf-binary" },
              body: b,
            });
            if (q.ok) spSet("noveliaModelSent", x.id, ts);
          }
        }
      }
      return ch;
    },
    async model(id) {
      const r = await f("/api/models/" + id);
      return r.ok ? r.blob() : null;
    },

    async pushDraft(id) {
      const d = await getD(id);
      if (!d) return;
      const s = DS()[id] || { rev: 0, at: 0 },
        st = NoveliaWriter.stamp(d);
      const body = { ...d, chapters: d.chapters.filter((c) => (c.updated || 0) > s.at) };
      if (!((d.coverAt || 0) > s.at)) delete body.cover;
      const r = await P(`/api/drafts/${id}?since=${s.rev}`, body, "PUT"),
        cur = (await getD(id)) || d;
      await putD(NoveliaWriter.merge(cur, r));
      dsSet(id, { rev: r.rev, at: st });
      if (r.chapters.length || r.cover !== undefined || (r.updated || 0) > (cur.updated || 0))
        writer?.remote(id);
    },
    async drafts() {
      const rem = await jf("/api/drafts"),
        rv = new Map(rem.map((x) => [x.id, x.rev])),
        loc = await allD();
      for (const d of loc) {
        const s = DS()[d.id];
        if (!rv.has(d.id)) dsSet(d.id, { rev: 0, at: 0 });
        if (!rv.has(d.id) || !s || s.rev !== rv.get(d.id) || NoveliaWriter.stamp(d) > s.at)
          await queueDraft(d.id);
      }
      for (const x of rem)
        if (!loc.some((d) => d.id === x.id)) {
          const r = await jf(`/api/drafts/${x.id}`);
          await putD(r);
          dsSet(x.id, { rev: r.rev, at: NoveliaWriter.stamp(r) });
          writer?.remote(x.id);
        }
    },
    lookup: (q) => jf("/api/lookup?" + new URLSearchParams(q)),
    presenceCover: (b) =>
      jf(
        "/api/presence/cover",
        b
          ? { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: b }
          : { method: "DELETE" },
      ),
    ttsVoices: () => jf("/api/tts/voices"),
    ttsWarm: (voice) => P("/api/tts/warm", { voice }),
    async tts(voice, text) {
      const r = await f("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice, text }),
      });
      if (!r.ok) throw new Error(r.status);
      return r.blob();
    },
    me: () => jf("/api/me"),
    setName: (name) =>
      jf("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      }),
    setLang: (lang) =>
      jf("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      }),
    avatar: async () => {
      const r = await f("/api/me/avatar");
      return r.ok ? r.blob() : null;
    },
    putAvatar: (blob) =>
      jf("/api/me/avatar", { method: "PUT", headers: { "Content-Type": blob.type }, body: blob }),
    delAvatar: () => jf("/api/me/avatar", { method: "DELETE" }),
    password: (current, next, code) => P("/api/me/password", { current, next, code }),
    setNoStats: (noStats) => P("/api/me", { noStats }, "PATCH"),
    setEmail: (email, password, code) => P("/api/me/email", { email, password, code }),
    exportUrl: async () => new URL((await P("/api/me/export")).url, location.href).href,
    shares: () => jf("/api/me/shares"),
    unshare: (id) => jf("/api/me/shares/" + encodeURIComponent(id), { method: "DELETE" }),
    logout: () => P("/api/logout"),
    logoutOthers: () => P("/api/logout-others"),
    remove: (password, code) => P("/api/me", { password, code }, "DELETE"),
    sessions: () => jf("/api/me/sessions"),
    revoke: (id) => jf("/api/me/sessions/" + encodeURIComponent(id), { method: "DELETE" }),
    mfaSetup: (password, code) => P("/api/me/mfa/setup", { password, code }),
    mfaEnable: (code, name) => P("/api/me/mfa/enable", { code, name }),
    mfaApps: () => jf("/api/me/mfa/apps"),
    mfaAppDel: (id, password, code) =>
      P("/api/me/mfa/apps/" + encodeURIComponent(id) + "/remove", { password, code }),
    mfaDisable: (password, code) => P("/api/me/mfa/disable", { password, code }),
    mfaRecovery: (password, code) => P("/api/me/mfa/recovery", { password, code }),
    pkStart: (password, code) => P("/api/me/passkeys/start", { password, code }),
    pkAdd: (b) => P("/api/me/passkeys", b),
    passkeys: () => jf("/api/me/passkeys"),
    pkDel: (id) => jf("/api/me/passkeys/" + encodeURIComponent(id), { method: "DELETE" }),
    qr: () => P("/api/me/qr"),
    loginReqs: () => jf("/api/me/login-requests"),
    loginAnswer: (id, b) => P("/api/me/login-requests/" + encodeURIComponent(id), b),
    async stats() {
      if (NoveliaStats.off()) return;
      NoveliaStats.merge(await P("/api/stats", NoveliaStats.data(), "PUT"));
    },

    async syncAll() {
      let n = 0;
      await this.settings();
      loadProfile().catch(() => {});
      for (const d of await this.list()) if (await this.apply(d.hash, d)) n++;
      for (const b of await allB()) await this.push(b);
      try {
        await this.collections();
      } catch (e) {}
      try {
        if (await this.rack()) rackRefresh();
      } catch (e) {}
      this.stats().catch(() => {});
      try {
        await this.drafts();
      } catch (e) {
        console.error(e);
      }
      return n;
    },
  };
}
let ME = null,
  avUrl = null;
const accRaw = () => sessionStorage.noveliaAcc || localStorage.noveliaAcc;
const account = () => JSON.parse(accRaw() || "null");
function paintProfile() {
  const c = account(),
    name = ME?.name || "",
    init = (name || c?.email || "?")[0].toUpperCase();
  const img = avUrl ? `<img src="${avUrl}" alt="">` : "";
  $("av").innerHTML = img || init;
  $("bCfg").innerHTML = c ? `<span class="mini">${img || init}</span>` : ico("user");
  $("pName").textContent = name || t("noName");
  $("aInfo").textContent = c?.email || "";
  $("avDel").style.display = ME?.avatar ? "" : "none";
  if (ME) {
    $("stBooks").textContent = ME.books;
    $("stSince").textContent = new Date(ME.createdAt).toLocaleDateString(LOC, {
      month: "short",
      year: "numeric",
    });
    $("mfaState").innerHTML = ME.mfaEnabled
      ? t("mfaOnState", { n: ME.recoveryLeft })
      : t("mfaOffState");
  }
  const mfa = !!ME?.mfaEnabled;
  $("mfaOn").textContent = t(mfa ? "add" : "enable");
  $("mfaActs").style.display = $("mfaList").style.display = mfa ? "" : "none";
  document.querySelectorAll(".mfaF").forEach((e) => (e.style.display = mfa ? "" : "none"));
}
const ago = (x) => {
  const d = now() - x;
  return d < 120
    ? t("justNow")
    : d < 3600
      ? t("minAgo", { n: Math.round(d / 60) })
      : d < 86400
        ? t("hAgo", { n: Math.round(d / 3600) })
        : new Date(x * 1000).toLocaleDateString(LOC);
};
async function loadSessions() {
  if (!dav) return;
  const L = $("sessList");
  try {
    const ss = await dav.sessions();
    L.innerHTML = "";
    ss.forEach((x) => {
      const d = document.createElement("div");
      d.className = "sess";
      d.innerHTML = '<div class="tx"><b></b><small></small></div>';
      d.querySelector("b").textContent = x.device;
      d.querySelector("small").textContent = t("sessLine", {
        ago: ago(x.lastSeen),
        ip: x.ip || "?",
        d: new Date(x.createdAt * 1000).toLocaleDateString(LOC),
      });
      if (x.current)
        d.insertAdjacentHTML("beforeend", `<span class="tag">${t("thisDevice")}</span>`);
      else {
        const b = document.createElement("button");
        b.className = "btn ghost";
        b.textContent = t("signOut");
        b.onclick = async () => {
          try {
            await dav.revoke(x.id);
            msg(t("deviceOut"));
            loadSessions();
          } catch (e) {
            err(e);
          }
        };
        d.append(b);
      }
      L.append(d);
    });
  } catch (e) {}
}
async function loadShares() {
  const L = $("shareList");
  const ss = dav ? await dav.shares().catch(() => []) : [];
  $("shareBox").hidden = !ss.length;
  L.innerHTML = "";
  ss.forEach((x) => {
    const d = document.createElement("div");
    d.className = "sess";
    d.innerHTML = `<div class="tx"><b>${esc(x.title)}</b><small>${t("shareUntil", { d: new Date(x.expiresAt * 1000).toLocaleDateString(LOC) })}</small></div><button class="btn ghost">${t("shareStop")}</button>`;
    d.querySelector("button").onclick = async () => {
      try {
        await dav.unshare(x.id);
        msg(t("shareStopped"));
        loadShares();
      } catch (e) {
        err(e);
      }
    };
    L.append(d);
  });
}
$("skip").onclick = (e) => {
  e.preventDefault();
  document.querySelector("#lib main").focus();
};
const statsUI = () => ($("statsOn").checked = !NoveliaStats.off());
statsUI();
$("statsOn").onchange = async (e) => {
  const off = !e.target.checked;
  if (off && !confirm(t("confirmStatsOff"))) return statsUI();
  try {
    if (dav) ME = await dav.setNoStats(off);
    NoveliaStats.refuse(off);
    if (off) msg(t("statsGone"));
    render();
  } catch (x) {
    err(x);
  }
  statsUI();
};
$("dataCopy").onclick = async () => {
  const A = window.NoveliaAndroid;
  if (A && !A.download) return msg(t("dataCopyOld"));
  try {
    const u = await dav.exportUrl();
    A ? A.download(u) : (location.href = u);
    msg(t("dataCopyGo"));
  } catch (x) {
    err(x);
  }
};
$("mailSave").onclick = async () => {
  try {
    await dav.setEmail($("mailNew").value, $("mailPw").value, $("mailCode").value);
    ["mailNew", "mailPw", "mailCode"].forEach((i) => ($(i).value = ""));
    msg(t("mailAsked"));
  } catch (x) {
    err(x);
  }
};
async function loadProfile() {
  if (!dav) return;
  const prev = ME?.avatar;
  ME = await dav.me();
  const acc = account();
  if (acc && acc.email !== ME.email) {
    acc.email = ME.email;
    (sessionStorage.noveliaAcc ? sessionStorage : localStorage).noveliaAcc = JSON.stringify(acc);
  }
  if (NoveliaStats.off() !== !!ME.noStats) {
    NoveliaStats.refuse(!!ME.noStats);
    statsUI();
    render();
  }
  localStorage.noveliaMe = JSON.stringify(ME);
  if (ME.avatar && (ME.avatar !== prev || !avUrl)) {
    const b = await dav.avatar();
    if (avUrl && avUrl.startsWith("blob:")) URL.revokeObjectURL(avUrl);
    avUrl = b ? URL.createObjectURL(b) : null;
    if (b)
      try {
        localStorage.noveliaAv = await new Promise((r) => {
          const fr = new FileReader();
          fr.onload = () => r(fr.result);
          fr.readAsDataURL(b);
        });
      } catch (e) {}
  }
  if (!ME.avatar) {
    avUrl = null;
    localStorage.removeItem("noveliaAv");
  }
  if (document.activeElement !== $("pseudo")) $("pseudo").value = ME.name || "";
  paintProfile();
}
function initDav() {
  const c = account();
  dav = c && c.token ? Api(c) : null;
  $("accIn").style.display = c ? "block" : "none";
  $("accOut").style.display = c ? "none" : "block";
  $("accTitle").textContent = c ? t("accTitleIn") : t("accTitleOut");
  if (c) {
    ME = JSON.parse(localStorage.noveliaMe || "null");
    avUrl = localStorage.noveliaAv || null;
    $("aMail").value = c.email;
    $("pseudo").value = ME?.name || "";
  } else {
    ME = null;
    avUrl = null;
  }
  paintProfile();
}
const err = (e, d) =>
  msg(e?.msg || d || (String(e?.message) === "401" ? t("expired") : t("unreachable")));
function squareImage(file) {
  return new Promise((ok, ko) => {
    const i = new Image();
    i.onload = () => {
      const s = Math.min(i.naturalWidth, i.naturalHeight),
        c = document.createElement("canvas");
      c.width = c.height = 256;
      c.getContext("2d").drawImage(
        i,
        (i.naturalWidth - s) / 2,
        (i.naturalHeight - s) / 2,
        s,
        s,
        0,
        0,
        256,
        256,
      );
      URL.revokeObjectURL(i.src);
      c.toBlob((b) => (b ? ok(b) : ko(new Error("img"))), "image/jpeg", 0.9);
    };
    i.onerror = ko;
    i.src = URL.createObjectURL(file);
  });
}
$("avFile").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f || !dav) return;
  try {
    const b = await squareImage(f);
    await dav.putAvatar(b);
    avUrl = null;
    ME = null;
    await loadProfile();
    msg(t("photoOk"));
  } catch (x) {
    err(x, t("badImage"));
  }
};
$("avDel").onclick = async () => {
  try {
    await dav.delAvatar();
    await loadProfile();
    msg(t("photoRemoved"));
  } catch (x) {
    err(x);
  }
};
$("pSave").onclick = async () => {
  try {
    ME = await dav.setName($("pseudo").value);
    localStorage.noveliaMe = JSON.stringify(ME);
    paintProfile();
    msg(t("nameSaved"));
  } catch (x) {
    err(x);
  }
};
$("pseudo").onkeydown = (e) => {
  if (e.key === "Enter") $("pSave").click();
};
$("pwSave").onclick = async () => {
  if ($("pwNew").value !== $("pwConf").value) return msg(t("pwMismatch"));
  try {
    await dav.password($("pwCur").value, $("pwNew").value, $("pwCode").value);
    ["pwCur", "pwNew", "pwConf", "pwCode"].forEach((i) => ($(i).value = ""));
    msg(t("pwChanged"));
    loadProfile();
    loadSessions();
  } catch (x) {
    err(x);
  }
};
$("logOthers").onclick = async () => {
  try {
    const r = await dav.logoutOthers();
    msg(t("devicesOut", { n: r.closed }));
    loadProfile();
    loadSessions();
  } catch (x) {
    err(x);
  }
};
const forget = () => {
  sessionStorage.removeItem("noveliaAcc");
  ["noveliaAcc", "noveliaMe", "noveliaAv", "noveliaSpineSent", "noveliaDraftSync"].forEach((k) =>
    localStorage.removeItem(k),
  );
};
$("delAcc").onclick = async () => {
  if (!confirm(t("confirmDelAcc"))) return;
  try {
    await dav.remove($("delPw").value, $("delCode").value);
    forget();
    initDav();
    show(null);
    msg(t("accDeleted"));
  } catch (x) {
    err(x);
  }
};
function expired() {
  if (!accRaw()) return;
  forget();
  initDav();
  msg(t("expired"));
}

let authCb = null;
function askAuth(title, txt, { pw = true, code = !!ME?.mfaEnabled, either = false } = {}) {
  return new Promise((ok) => {
    authCb = ok;
    $("authTitle").textContent = title;
    $("authTxt").textContent = txt || "";
    $("authPw").value = $("authCode").value = "";
    const swap = either && !!ME?.mfaEnabled;
    const set = (byPw) => {
      $("authPwF").style.display = (swap ? byPw : pw) ? "" : "none";
      $("authCodeF").style.display = (swap ? !byPw : code) ? "" : "none";
      $("authSwap").hidden = !swap;
      $("authSwap").textContent = t(byPw ? "authUseCode" : "authUsePw");
      $("authSwap").onclick = () => {
        $("authPw").value = $("authCode").value = "";
        set(!byPw);
        $(byPw ? "authCode" : "authPw").focus();
      };
    };
    set(true);
    show("shAuth");
    setTimeout(() => $(pw || swap ? "authPw" : "authCode").focus(), 300);
  });
}
$("authOk").onclick = () => {
  const cb = authCb;
  authCb = null;
  show(null);
  cb && cb({ password: $("authPw").value, code: $("authCode").value });
};
$("authNo").onclick = () => {
  const cb = authCb;
  authCb = null;
  show("shCfg");
  cb && cb(null);
};
["authPw", "authCode"].forEach(
  (i) =>
    ($(i).onkeydown = (e) => {
      if (e.key === "Enter") $("authOk").click();
    }),
);

function showCodes(l) {
  $("codes").innerHTML = "";
  l.forEach((c) => {
    const s = document.createElement("span");
    s.textContent = c;
    $("codes").append(s);
  });
  $("mfa1").hidden = true;
  $("mfa2").hidden = false;
  show("shMfa");
  showCodes.list = l;
}
$("mfaOn").onclick = async () => {
  const add = !!ME?.mfaEnabled;
  const a = await askAuth(t(add ? "mfaAddT" : "mfaOnT"), t(add ? "mfaAddTxt" : "mfaOnTxt"));
  if (!a) return;
  try {
    const r = await dav.mfaSetup(a.password, a.code);
    $("qr").src = r.qr;
    $("secret").textContent = r.secret.replace(/(.{4})/g, "$1 ").trim();
    $("mfaSetCode").value = $("mfaName").value = "";
    $("mfaEnable").textContent = t(add ? "add" : "enable");
    $("mfa1").hidden = false;
    $("mfa2").hidden = true;
    show("shMfa");
  } catch (x) {
    err(x);
    show("shCfg");
  }
};
$("mfaEnable").onclick = async () => {
  try {
    const r = await dav.mfaEnable($("mfaSetCode").value, $("mfaName").value);
    if (r.recovery) showCodes(r.recovery);
    else {
      msg(t("mfaAdded"));
      show("shCfg");
    }
    loadProfile();
    loadMfaApps();
  } catch (x) {
    err(x);
  }
};
$("mfaSetCode").onkeydown = (e) => {
  if (e.key === "Enter") $("mfaEnable").click();
};
$("mfaCancel").onclick = () => show("shCfg");
$("mfaCodes").onclick = async () => {
  const a = await askAuth(t("codesT"), t("codesTxt"));
  if (!a) return;
  try {
    const r = await dav.mfaRecovery(a.password, a.code);
    showCodes(r.recovery);
    loadProfile();
  } catch (x) {
    err(x);
    show("shCfg");
  }
};
$("mfaOff").onclick = async () => {
  const a = await askAuth(t("mfaOffT"), t("mfaOffTxt"));
  if (!a) return;
  try {
    await dav.mfaDisable(a.password, a.code);
    msg(t("mfaDisabled"));
    await loadProfile();
  } catch (x) {
    err(x);
  }
  show("shCfg");
};
$("cCopy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(showCodes.list.join("\n"));
    msg(t("codesCopied"));
  } catch (e) {
    msg(t("codesCopyFail"));
  }
};
$("cSave").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        t("codesFile", { e: (account() || {}).email || "" }) +
          "\n\n" +
          showCodes.list.join("\n") +
          "\n",
      ],
      { type: "text/plain" },
    ),
  );
  a.download = t("codesName");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$("cDone").onclick = () => {
  showCodes.list = null;
  $("codes").innerHTML = "";
  show("shCfg");
};

function keyRows(L, l, name, remove) {
  L.innerHTML = "";
  L.hidden = !l.length;
  l.forEach((x, i) => {
    const d = document.createElement("div");
    d.className = "sess";
    d.innerHTML = '<div class="tx"><b></b><small></small></div>';
    d.querySelector("b").textContent = x.name || name(i);
    d.querySelector("small").textContent = t("pkLine", {
      d: new Date(x.createdAt * 1000).toLocaleDateString(LOC),
      u: x.lastUsed ? t("pkUsed", { ago: ago(x.lastUsed) }) : t("pkNever"),
    });
    const b = document.createElement("button");
    b.className = "btn ghost";
    b.textContent = t("remove");
    b.onclick = () => remove(x).catch(err);
    d.append(b);
    L.append(d);
  });
}
async function loadPasskeys() {
  if (!dav || !hasPk) return;
  try {
    keyRows(
      $("pkList"),
      await dav.passkeys(),
      () => t("passkeys"),
      async (x) => {
        await dav.pkDel(x.id);
        msg(t("pkRemoved"));
        loadPasskeys();
      },
    );
  } catch (e) {}
}
async function loadMfaApps() {
  if (!dav) return;
  try {
    const l = await dav.mfaApps();
    keyRows(
      $("mfaList"),
      l,
      (i) => t("mfaAppN", { n: i + 1 }),
      async (x) => {
        const a = await askAuth(t("mfaDelT"), t("mfaDelTxt"));
        if (!a) return;
        try {
          await dav.mfaAppDel(x.id, a.password, a.code);
          msg(t("mfaRemoved"));
          loadMfaApps();
        } finally {
          show("shCfg");
        }
      },
    );
    $("mfaList")
      .querySelectorAll(".btn")
      .forEach((b) => (b.hidden = l.length < 2));
  } catch (e) {}
}
$("pkAdd").onclick = async () => {
  const a = await askAuth(t("pkAddT"), t("pkAddTxt"), { either: true });
  if (!a) return;
  try {
    const s = await dav.pkStart(a.password, a.code);
    const c = await navigator.credentials.create({
      publicKey: {
        challenge: unb64u(s.challenge),
        rp: { id: s.rpId, name: "Novelia" },
        user: { id: unb64u(s.user.id), name: s.user.name, displayName: s.user.name },
        pubKeyCredParams: [-7, -8, -257].map((alg) => ({ type: "public-key", alg })),
        authenticatorSelection: { residentKey: "required", userVerification: "required" },
        excludeCredentials: s.exclude.map((id) => ({ type: "public-key", id: unb64u(id) })),
        attestation: "none",
        timeout: 120000,
      },
    });
    const pk = c.response.getPublicKey?.();
    if (!pk) msg(t("pkUnsupported"));
    else {
      await dav.pkAdd({
        id: c.id,
        clientDataJSON: b64u(c.response.clientDataJSON),
        authenticatorData: b64u(c.response.getAuthenticatorData()),
        publicKey: b64u(pk),
        alg: c.response.getPublicKeyAlgorithm(),
      });
      msg(t("pkAdded"));
      loadPasskeys();
    }
  } catch (x) {
    x instanceof DOMException ? msg(t("pkCancel")) : err(x);
  }
  show("shCfg");
};

let lrOpen = null;
const lrSeen = new Set();
async function checkLoginReqs() {
  if (!dav || document.hidden) return;
  if (lrOpen && !$("shLr").classList.contains("on")) lrOpen = null;
  if (lrOpen) return;
  let l;
  try {
    l = await dav.loginReqs();
  } catch (e) {
    return;
  }
  const a = l.find((x) => !lrSeen.has(x.id));
  if (!a) return;
  lrOpen = a.id;
  lrSeen.add(a.id);
  $("lrTxt").textContent = t("lrTxt", { device: a.device, ip: a.ip || "?" });
  $("lrNums").innerHTML = "";
  a.choices.forEach((n) => {
    const b = document.createElement("button");
    b.className = "btn";
    b.textContent = n;
    b.onclick = () => lrAnswer(a.id, { n });
    $("lrNums").append(b);
  });
  $("lrNo").onclick = () => lrAnswer(a.id, { deny: true });
  show("shLr");
}
async function lrAnswer(id, b) {
  lrOpen = null;
  show(null);
  try {
    msg((await dav.loginAnswer(id, b)).ok ? t("lrOk") : t("lrDenied"));
  } catch (x) {
    err(x);
  }
}
setInterval(checkLoginReqs, 5000);

let ticket = null,
  resetTok = null;
const authMode = (m) => {
  $("vLogin").classList.toggle("up", m === "up");
  document
    .querySelectorAll("#authSeg button")
    .forEach((b) => b.setAttribute("aria-selected", b.classList.toggle("on", b.dataset.m === m)));
  $("aIntro").textContent = t(($("aIntro").dataset.t = m === "up" ? "regIntro" : "loginIntro"));
  $("aPass").autocomplete = m === "up" ? "new-password" : "current-password";
};
document.querySelectorAll("#authSeg button").forEach((b) => (b.onclick = () => authMode(b.dataset.m)));
authMode("in");
const view = (v) => {
  ["vLogin", "vMfa", "vForgot", "vReset", "vInfo"].forEach((x) => ($(x).hidden = x !== v));
  if (v !== "vMfa") stopDev();
};
const info = (s) => {
  $("infoTxt").textContent = s;
  view("vInfo");
};
async function pub(p, b) {
  try {
    const r = await fetch(p, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Novelia-Lang": LANG },
      body: JSON.stringify(b),
    });
    let j = {};
    try {
      j = await r.json();
    } catch (e) {}
    return { ok: r.ok, status: r.status, j };
  } catch (e) {
    return { ok: false, j: { error: t("unreachable") } };
  }
}
async function loggedIn(token, email) {
  const keep = $("aRemember").checked;
  (keep ? sessionStorage : localStorage).removeItem("noveliaAcc");
  (keep ? localStorage : sessionStorage).noveliaAcc = JSON.stringify({
    server: "",
    email: email || $("aMail").value.trim().toLowerCase(),
    token,
  });
  $("aPass").value = "";
  $("mfaCode").value = "";
  ticket = null;
  initDav();
  view("vLogin");
  show(null);
  await doSync();
  shareLink();
}
$("aLogin").onclick = async () => {
  $("unver").hidden = true;
  const r = await pub("/api/login", {
    email: $("aMail").value,
    password: $("aPass").value,
    remember: $("aRemember").checked,
  });
  if (!r.ok) {
    if (r.j.code === "unverified") $("unver").hidden = false;
    return msg(r.j.error || t("error", { s: r.status }));
  }
  if (r.j.mfa) {
    ticket = r.j.ticket;
    $("mfaCode").value = "";
    view("vMfa");
    setTimeout(() => $("mfaCode").focus(), 50);
    return;
  }
  loggedIn(r.j.token);
};
$("mfaGo").onclick = async () => {
  const r = await pub("/api/login/mfa", { ticket, code: $("mfaCode").value });
  if (!r.ok) {
    msg(r.j.error || t("badCode"));
    if (r.j.code === "ticket") view("vLogin");
    return;
  }
  loggedIn(r.j.token, r.j.email);
};
$("mfaCode").onkeydown = (e) => {
  if (e.key === "Enter") $("mfaGo").click();
};
const ticketFail = (r) => {
  msg(r.j.error || t("error", { s: r.status }));
  if (r.j.code === "ticket") view("vLogin");
};
$("mfaMail").onclick = async () => {
  const r = await pub("/api/login/mfa/mail", { ticket });
  if (!r.ok) return ticketFail(r);
  msg(t("mfaMailSent"));
  $("mfaCode").focus();
};
let devPoll = null;
function stopDev() {
  clearInterval(devPoll);
  devPoll = null;
  $("mfaDevBox").hidden = true;
}
$("mfaDev").onclick = async () => {
  const r = await pub("/api/login/device", { ticket });
  if (!r.ok) return ticketFail(r);
  $("mfaDevN").textContent = r.j.n;
  $("mfaDevBox").hidden = false;
  clearInterval(devPoll);
  devPoll = setInterval(async () => {
    const p = await pub("/api/login/device/poll", { ticket });
    if (p.ok && p.j.wait) return;
    stopDev();
    if (p.ok) return loggedIn(p.j.token, p.j.email);
    ticketFail(p);
  }, 2500);
};
const b64u = (b) =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const unb64u = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hasPk = !!window.PublicKeyCredential;
document.querySelectorAll(".pkOnly").forEach((e) => (e.hidden = !hasPk));
$("aPasskey").onclick = async () => {
  const s = await pub("/api/passkey/start", {});
  if (!s.ok) return msg(s.j.error || t("error", { s: s.status }));
  let c;
  try {
    c = await navigator.credentials.get({
      publicKey: {
        challenge: unb64u(s.j.challenge),
        rpId: s.j.rpId,
        userVerification: "required",
        timeout: 120000,
      },
    });
  } catch (e) {
    return msg(t("pkCancel"));
  }
  const r = await pub("/api/passkey/login", {
    id: c.id,
    clientDataJSON: b64u(c.response.clientDataJSON),
    authenticatorData: b64u(c.response.authenticatorData),
    signature: b64u(c.response.signature),
    remember: $("aRemember").checked,
  });
  if (!r.ok) return msg(r.j.error || t("error", { s: r.status }));
  loggedIn(r.j.token, r.j.email);
};
$("aReg").onclick = async () => {
  if ($("aPass").value !== $("aConf").value) return msg(t("pwMismatch"));
  const r = await pub("/api/register", { email: $("aMail").value, password: $("aPass").value });
  if (!r.ok) return msg(r.j.error || t("error", { s: r.status }));
  $("aPass").value = $("aConf").value = "";
  authMode("in");
  info(r.j.message);
};
$("resend").onclick = async () => {
  const r = await pub("/api/verify/resend", { email: $("aMail").value });
  info(r.j.message || r.j.error);
};
$("lnkForgot").onclick = () => {
  $("fMail").value = $("aMail").value;
  view("vForgot");
};
$("fGo").onclick = async () => {
  const r = await pub("/api/password/forgot", { email: $("fMail").value });
  info(r.j.message || r.j.error);
};
$("rGo").onclick = async () => {
  if ($("rNew").value !== $("rConf").value) return msg(t("pwMismatch"));
  const r = await pub("/api/password/reset", {
    token: resetTok,
    password: $("rNew").value,
    code: $("rCode").value || undefined,
  });
  if (!r.ok) {
    if (r.j.code === "mfa_required" || r.j.code === "mfa_invalid") $("rCodeF").hidden = false;
    return msg(r.j.error);
  }
  resetTok = null;
  ["rNew", "rConf", "rCode"].forEach((i) => ($(i).value = ""));
  forget();
  initDav();
  info(t("pwResetDone"));
};
document.querySelectorAll("#accOut .back").forEach(
  (b) =>
    (b.onclick = () => {
      ticket = null;
      view("vLogin");
    }),
);
$("aOut").onclick = async () => {
  try {
    await dav?.logout();
  } catch (e) {}
  forget();
  initDav();
  show(null);
  msg(t("loggedOut"));
};
$("aPass").onkeydown = (e) => {
  if (e.key === "Enter") $("aLogin").click();
};
$("aSyncNow").onclick = () => {
  show(null);
  doSync();
};

async function mailLinks() {
  const go = location.hash === "#rack" ? openRack : location.hash === "#stats" ? openStats : null,
    rd = location.hash.startsWith("#read=") && decodeURIComponent(location.hash.slice(6));
  if (go || rd) {
    history.replaceState(null, "", location.pathname + location.search);
    show(null);
    if (go) go();
    else if (!cur || cur.hash !== rd) {
      if (cur) await closeBook();
      openBook(rd);
    }
    return;
  }
  const h = new URLSearchParams(location.hash.slice(1)),
    v = h.get("verify"),
    rs = h.get("reset"),
    q = h.get("qr");
  if (!v && !rs && !q) return;
  history.replaceState(null, "", location.pathname + location.search);
  $("accIn").style.display = "none";
  $("accOut").style.display = "block";
  show("shCfg");
  if (q) {
    const r = await pub("/api/login/qr", { token: q });
    if (r.ok) return loggedIn(r.j.token, r.j.email);
    return info(r.j.error);
  }
  if (v) {
    const r = await pub("/api/verify", { token: v });
    if (r.ok && r.j.changed) {
      initDav();
      if (dav) loadProfile().catch(() => {});
      $("aMail").value = r.j.email;
      return dav ? msg(t("mailChanged")) : info(t("mailChanged"));
    }
    if (r.ok) {
      $("aMail").value = r.j.email || "";
      info(t("verified"));
    } else info(r.j.error);
  }
  if (rs) {
    resetTok = rs;
    $("rCodeF").hidden = true;
    view("vReset");
  }
}
async function doSync() {
  if (!dav) {
    show("shCfg");
    return;
  }
  const ic = $("bSync").firstElementChild;
  ic.classList.add("spin");
  try {
    const n = await dav.syncAll();
    await render();
    msg(n ? tn(n, "updated1", "updatedN") : t("synced"));
  } catch (e) {
    msg(String(e.message) === "401" ? t("expired") : t("syncError"));
    console.error(e);
  } finally {
    ic.classList.remove("spin");
  }
}
$("bSync").onclick = doSync;

const APPV = "2.9.31";
$("appV").textContent =
  "Novelia " + (/Novelia(?:Android)?\/(\d+\.\d+\.\d+)/.exec(navigator.userAgent)?.[1] || APPV);
let updShown = false;
function updBar(txt, label, go) {
  if (updShown) return;
  updShown = true;
  $("updT").textContent = txt;
  $("updGo").textContent = label;
  $("upd").hidden = false;
  $("updGo").onclick = go;
  $("updX").onclick = () => {
    $("upd").hidden = true;
  };
}
const D = window.noveliaDesktop || window.folioDesktop;
function offerApp(u) {
  updBar(t("updApp", { v: u.version }), t("updGo"), async () => {
    $("updGo").disabled = true;
    D.onProgress?.(
      (p) =>
        ($("updT").textContent = t("updGet", {
          p: Math.round(p * 100) + (LANG === "fr" ? " %" : "%"),
        })),
    );
    try {
      await D.installUpdate();
    } catch (e) {
      $("updT").textContent = t("updFail");
      $("updGo").disabled = false;
    }
  });
}
async function checkUpd() {
  if (updShown || !navigator.onLine) return;
  try {
    const v = (await (await fetch("version.json", { cache: "no-store" })).json()).version;
    if (v && v !== APPV)
      return updBar(t("updWeb") + " (" + v + ")", t("updGo"), () => location.reload());
  } catch (e) {}

  if (D && !D.checkUpdate)
    return updBar(t("updOld"), t("updDl"), () => {
      window.open(location.origin + "/download");
      $("upd").hidden = true;
    });
  if (!D) return;
  try {
    const u = await D.checkUpdate();
    if (u?.version) offerApp(u);
  } catch (e) {}
}

if (D?.checkUpdate) {
  const a = $("updLnk");
  a.hidden = false;
  a.onclick = async (e) => {
    e.preventDefault();
    let u = null;
    try {
      u = await D.checkUpdate();
    } catch (x) {}
    if (u?.version) {
      updShown = false;
      offerApp(u);
    } else
      msg(u?.current ? t("updNone", { v: u.current }) : t("updNone", { v: "" }).replace("  ", " "));
  };
}
if (window.NoveliaAndroid?.checkUpdate) {
  const a = $("updLnk");
  a.hidden = false;
  a.onclick = (e) => {
    e.preventDefault();
    NoveliaAndroid.checkUpdate();
  };
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkUpd();
  else nudge(false);
});
setInterval(checkUpd, 3600e3);
setTimeout(checkUpd, 4000);
addEventListener("hashchange", mailLinks);
const layers = () =>
  [
    !$("rack").hidden,
    !$("stats").hidden,
    $("rd").classList.contains("on"),
    !!document.querySelector(".sheet.on"),
  ].filter(Boolean).length;
const closeTop = () => {
  if (document.querySelector(".sheet.on")) $("scrim").onclick();
  else if ($("rd").classList.contains("on")) $("bBack").click();
  else if (!$("stats").hidden) $("stBack").click();
  else if (!$("rack").hidden) $("rkBack").click();
};
const navSync = () => {
  const n = layers(),
    d = history.state?.nv || 0;
  if (n > d)
    history.pushState(
      {
        nv: n,
        o: document.querySelector(".sheet.on")
          ? null
          : $("rd").classList.contains("on")
            ? cur?.hash
            : !$("stats").hidden
              ? "stats"
              : "rack",
      },
      "",
    );
  else if (n < d) history.go(n - d);
};
addEventListener("popstate", () => {
  const d = history.state?.nv || 0,
    o = history.state?.o;
  for (let n; (n = layers()) > d; ) {
    closeTop();
    if (layers() >= n) return;
  }
  if (layers() >= d) return;
  if (o === "stats") openStats();
  else if (o === "rack") openRack();
  else if (o) openBook(o);
  else history.go(layers() - d);
});
const navObs = new MutationObserver(navSync);
["rack", "stats", "rd", ...sheets].forEach((id) =>
  navObs.observe($(id), { attributes: true, attributeFilter: ["hidden", "class"] }),
);
(async () => {
  initDav();
  outer();
  await open();
  mailLinks();
  render();
  shareLink();
  if (navigator.serviceWorker)
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
  if (dav) doSync();
})();
