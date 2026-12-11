/* La Perku · traducció al català.
   Tradueix el text de la interfície al vol (nodes de text i atributs).
   No toca títols de cançons ni noms d'instruments: només coincideixen
   frases fixes de la interfície. */
(function(){
const CA={
'Entrando…':'Entrant…','Guardando…':'Desant…',
'(vacía)':'(buida)','+ Nueva canción':'+ Cançó nova','+ Sección':'+ Secció',
'1 compás':'1 compàs','1 tiempo':'1 temps','2 compases de entrada':'2 compassos d\'entrada',
'2/4 · semicorcheas':'2/4 · semicorxeres','4/4 · semicorcheas':'4/4 · semicorxeres','4/4 · tresillos':'4/4 · tresets',
'Abierto':'Obert','Abrir':'Obrir','Abrir o cerrar gráfico':'Obrir o tancar el gràfic','Abrir o cerrar partitura':'Obrir o tancar la partitura',
'Admin':'Admin','Admin: todo':'Admin: tot','Ajustar BPM exacto':'Ajustar els BPM exactes','Apagado':'Apagat',
'Aplicar a la canción abierta':'Aplicar a la cançó oberta',
'Arriba aparece el nombre de cada parte de lo que estás escuchando.':'A dalt apareix el nom de cada part del que estàs escoltant.',
'Ayuda: cómo leerlo':'Ajuda: com llegir-ho',
'Añade secciones a la estructura para tocar la canción completa':'Afegeix seccions a l\'estructura per tocar la cançó sencera',
'Añadir':'Afegir','Añadir instrumento':'Afegir instrument','Añadir parte':'Afegir part','Añadir parte a la estructura':'Afegir una part a l\'estructura',
'Añadir silencio antes':'Afegir silenci abans','Añadir silencio después':'Afegir silenci després',
'BPM. Guarda para el grupo.':'BPM. Desa per al grup.','Bajar':'Baixar','Bienvenid@ a La Perku App':'Benvingud@ a La Perku App',
'Borrar esta canción':'Esborrar aquesta cançó','Borrar esta columna':'Esborrar aquesta columna','Borrar sección':'Esborrar la secció',
'Cada fila es un instrumento y cada casilla un trozo de tiempo. Las líneas gruesas separan compases y las finas, tiempos.':'Cada fila és un instrument i cada casella un tros de temps. Les línies gruixudes separen compassos i les fines, temps.',
'Cambiar contraseña':'Canviar la contrasenya','Cambiar mi contraseña':'Canviar la meva contrasenya','Cambios de':'Canvis de',
'Cancelar':'Cancel·lar','Canciones':'Cançons','Canción completa':'Cançó sencera',
'Canción copiada en texto: pégala en el chat':'Cançó copiada en text: enganxa-la al xat','Canción copiada: pégala donde quieras':'Cançó copiada: enganxa-la on vulguis',
'Canción nueva':'Cançó nova','Cargando':'Carregant','Castellano':'Castellano','Català':'Català','Cerrar':'Tancar','Columna':'Columna',
'Columna borrada':'Columna esborrada','Columna de silencio añadida':'Columna de silenci afegida','Compases':'Compassos',
'Compases pegados en':'Compassos enganxats a','Compás':'Compàs',
'Con − y + haces el gráfico más pequeño o más grande.':'Amb − i + fas el gràfic més petit o més gran.',
'Consejo: grábalo más lento que la canción; luego suena al tempo normal.':'Consell: grava-ho més lent que la cançó; després sona al tempo normal.',
'Contraseña':'Contrasenya','Contraseña cambiada':'Contrasenya canviada','Contraseña cambiada ✓':'Contrasenya canviada ✓','Contraseña nueva':'Contrasenya nova',
'Copiar del compás':'Copiar del compàs','Copiar en texto':'Copiar en text','Copiar y pegar compases ·':'Copiar i enganxar compassos ·','Copiar y pegar compases…':'Copiar i enganxar compassos…',
'Corchea':'Corxera','Corchea de tresillo':'Corxera de treset',
'Crea la primera con «Nueva canción».':'Crea la primera amb «Cançó nova».','Crear':'Crear','Crear sección nueva':'Crear una secció nova',
'Cómo leerlo':'Com llegir-ho','Cómo suena la canción completa: orden y cuántas veces se repite cada parte':'Com sona la cançó sencera: ordre i quantes vegades es repeteix cada part',
'De serie suenan sonidos sintéticos. Podéis sustituir cada golpe por una grabación: lo mejor es grabar vuestros propios instrumentos (un golpe suelto por archivo), o bajar sonidos libres.':'De sèrie sonen sons sintètics. Podeu substituir cada cop per una gravació: el millor és gravar els vostres propis instruments (un cop solt per arxiu), o baixar sons lliures.',
'Descartar cambios':'Descartar els canvis','Deshacer':'Desfer','Deshacer todo':'Desfer-ho tot','Director':'Director','Director: canciones y sonidos':'Director: cançons i sons',
'Duplicar':'Duplicar','Duración de la canción completa:':'Durada de la cançó sencera:','Duración de la sección':'Durada de la secció','Editar':'Editar','Ej.: Timbal':'Ex.: Timbal',
'El nombre debe tener de 3 a 20 letras o números, sin espacios':'El nom ha de tenir de 3 a 20 lletres o números, sense espais',
'El texto no cambia nada de la canción':'El text no canvia res de la cançó',
'Elige una contraseña nueva de al menos 6 caracteres.':'Tria una contrasenya nova d\'almenys 6 caràcters.','Empezar':'Començar',
'Entra con tu usuario para escuchar las canciones.':'Entra amb el teu usuari per escoltar les cançons.','Entrada':'Entrada','Entrar':'Entrar',
'Es la misma música que el gráfico, escrita en pentagrama: una línea por instrumento.':'És la mateixa música que el gràfic, escrita en pentagrama: una línia per instrument.',
'Es la primera vez que entras (o te han restablecido la contraseña). Elige una contraseña nueva de al menos 6 caracteres para seguir.':'És la primera vegada que entres (o t\'han restablert la contrasenya). Tria una contrasenya nova d\'almenys 6 caràcters per continuar.',
'Escuchar':'Escoltar','Escuchar solo':'Escoltar només','Escuchar solo este':'Escoltar només aquest','Ese usuario ya existe':'Aquest usuari ja existeix',
'Este usuario no tiene acceso a La Perku':'Aquest usuari no té accés a La Perku','Estos volúmenes son solo para ti, en este dispositivo.':'Aquests volums són només per a tu, en aquest dispositiu.',
'Estructura':'Estructura','Falta actualizar la base de datos (roles.sql)':'Falta actualitzar la base de dades (roles.sql)','Falta configurar Supabase en js/config.js':'Falta configurar Supabase a js/config.js',
'Figura':'Figura','Fuerte':'Fort','Golpe':'Cop','Grabación ·':'Gravació ·','Grabar tocando':'Gravar tocant','Gráfico':'Gràfic',
'Guardado para todo el grupo ✓':'Desat per a tot el grup ✓','Guardado: ahora son los volúmenes de todo el grupo.':'Desat: ara són els volums de tot el grup.','Guardar':'Desar',
'Guardar contraseña':'Desar la contrasenya','Guardar estos volúmenes para todos':'Desar aquests volums per a tothom',
'Hay una versión nueva de la app: se pondrá al día cuando guardes y salgas de editar':'Hi ha una versió nova de l\'app: s\'actualitzarà quan desis i surtis d\'editar',
'Hay una versión nueva de la app: guarda y vuelve a abrirla':'Hi ha una versió nova de l\'app: desa i torna-la a obrir',
'Idioma':'Idioma','Importado (':'Importat (','Importar desde texto':'Importar des de text','Importar texto':'Importar text','Instrumento':'Instrument',
'Instrumento añadido. Carga sus sonidos y guarda para que lo tenga todo el grupo':'Instrument afegit. Carrega\'n els sons i desa perquè el tingui tot el grup',
'Jefa':'Cap','Jefa: usuarios':'Cap: usuaris','La estructura está vacía. Añade partes abajo.':'L\'estructura és buida. Afegeix parts a sota.',
'La estructura nombra secciones que no existen:':'L\'estructura esmenta seccions que no existeixen:',
'La primera vez cada persona entra con su nombre de usuario como contraseña y la app le pide elegir una nueva.':'La primera vegada cada persona entra amb el seu nom d\'usuari com a contrasenya i l\'app li demana triar-ne una de nova.',
'La sección termina en el compás':'La secció acaba al compàs','Largo del patrón':'Llargada del patró','Las dos contraseñas no coinciden':'Les dues contrasenyes no coincideixen','Lento':'Lent',
'Leyenda: . vacío · o normal/abierto · > fuerte · x apagado · | compás · espacio = tiempo':'Llegenda: . buit · o normal/obert · > fort · x apagat · | compàs · espai = temps',
'Listo':'Fet','Listo: la contraseña de':'Fet: la contrasenya de','Los instrumentos suenan con lo que ya tiene «':'Els instruments sonen amb el que ja té «',
'Línea':'Línia','Menos 1':'Menys 1','Menos 5':'Menys 5','Metrónomo':'Metrònom','Mi perfil':'El meu perfil','Más grande':'Més gran','Más pequeño':'Més petit',
'Músico':'Músic','Músico: escuchar':'Músic: escoltar','Negra':'Negra','No encontré ninguna sección en el texto':'No he trobat cap secció al text',
'No encontré una repetición clara, así que uso los':'No he trobat una repetició clara, així que faig servir els',
'No puede ser igual que tu usuario':'No pot ser igual que el teu usuari','No puedes quitarte a ti mismo':'No et pots treure a tu mateix',
'No se pudieron cargar las canciones (':'No s\'han pogut carregar les cançons (','No se pudo añadir:':'No s\'ha pogut afegir:','No se pudo cambiar:':'No s\'ha pogut canviar:',
'No se pudo cargar la lista de usuarios.':'No s\'ha pogut carregar la llista d\'usuaris.','No se pudo copiar':'No s\'ha pogut copiar','No se pudo entrar. Revisa la conexión':'No s\'ha pogut entrar. Revisa la connexió',
'No se pudo guardar:':'No s\'ha pogut desar:','No se pudo leer ese archivo de audio':'No s\'ha pogut llegir aquest arxiu d\'àudio','No se pudo quitar el usuario':'No s\'ha pogut treure l\'usuari',
'No tienes permiso para quitar a este usuario':'No tens permís per treure aquest usuari','Nombre de la canción':'Nom de la cançó','Nombre de la sección':'Nom de la secció',
'Nombre de usuario':'Nom d\'usuari','Nombre del nuevo usuario':'Nom del nou usuari','Normal':'Normal','Nueva canción':'Cançó nova','Nuevo instrumento':'Instrument nou',
'Para solo cuando dejes de tocar un compás, o pulsa Parar.':'S\'atura sol quan deixis de tocar un compàs, o prem Aturar.','Parar':'Aturar','Partitura':'Partitura','Patrón de':'Patró de',
'Pega el texto (el mismo formato que "Copiar canción en texto"). Las secciones con el mismo nombre se reemplazan y las nuevas se añaden. No se guarda hasta que pulses Guardar, y puedes deshacerlo.':'Enganxa el text (el mateix format que "Copiar en text"). Les seccions amb el mateix nom se substitueixen i les noves s\'afegeixen. No es desa fins que premis Desar, i ho pots desfer.',
'Pega primero el texto':'Enganxa primer el text','Pegar':'Enganxar','Pegar desde el compás':'Enganxar des del compàs','Perfil':'Perfil','Poner en «':'Posar a «',
'Ponle un nombre al instrumento':'Posa un nom a l\'instrument','Prepárate…':'Prepara\'t…','Procesando sonido…':'Processant el so…','Próximamente':'Properament',
'Próximamente · toca para empezar a escribirla':'Properament · toca per començar a escriure-la','Próximamente: solo la ven y abren los directores':'Properament: només la veuen i obren els directors',
'Quitar':'Treure','Quitar de los que suenan':'Treure dels que sonen','Quitar el inicio de aquí':'Treure l\'inici d\'aquí','Qué suena mientras grabas':'Què sona mentre graves',
'Recordarme en este dispositivo':'Recorda\'m en aquest dispositiu','Recuperados tus cambios sin guardar: dale a Guardar':'Recuperats els teus canvis sense desar: prem Desar',
'Repetir grabación':'Repetir la gravació','Repetir hasta el final de la sección':'Repetir fins al final de la secció','Repite la contraseña':'Repeteix la contrasenya',
'Reproductor':'Reproductor','Rápido':'Ràpid','Salir':'Sortir','Salir de la cuenta':'Sortir del compte','Se deshicieron todos los cambios':'S\'han desfet tots els canvis',
'Se escribirá':'S\'escriurà','Se repite hasta llenar «':'Es repeteix fins a omplir «','Secciones':'Seccions','Sección':'Secció','Sección anterior':'Secció anterior','Sección siguiente':'Secció següent',
'Semicorchea':'Semicorxera','Sin asignar':'Sense assignar','Sin canciones':'Sense cançons','Sin conexión con el servidor. Prueba en un rato.':'Sense connexió amb el servidor. Prova-ho d\'aquí a una estona.',
'Sin conexión. Para entrar la primera vez necesitas internet':'Sense connexió. Per entrar la primera vegada necessites internet','Sin conexión. Prueba otra vez':'Sense connexió. Torna-ho a provar',
'Sin conexión: no se ha podido guardar. Prueba cuando tengas internet':'Sense connexió: no s\'ha pogut desar. Prova-ho quan tinguis internet',
'Sin conexión: usando la última copia guardada en este dispositivo':'Sense connexió: fent servir l\'última còpia desada en aquest dispositiu',
'Sin guardar':'Sense desar','Sin nombre':'Sense nom','Sin respuesta del servidor':'Sense resposta del servidor','Solo cambia cómo la escuchas tú ahora.':'Només canvia com l\'escoltes tu ara.',
'Solo un admin puede crear admins':'Només un admin pot crear admins','Sonido cargado. Guarda para que lo tenga todo el grupo':'So carregat. Desa perquè el tingui tot el grup',
'Sonido sintético':'So sintètic','Sonidos':'Sons','Sonidos de Freesound.':'Sons de Freesound.','Subir':'Pujar','Suena como (hasta que cargues sus grabaciones)':'Sona com (fins que carreguis les seves gravacions)',
'Suena en este orden. Usa ‹ › para cambiarlo.':'Sona en aquest ordre. Fes servir ‹ › per canviar-lo.','Tempo':'Tempo','Tempo normal de «':'Tempo normal de «','Texto de la canción':'Text de la cançó',
'Tiempos extra':'Temps extra','Tiene que quedar al menos un admin':'Hi ha de quedar almenys un admin','Tiene que quedar al menos una canción':'Hi ha de quedar almenys una cançó',
'Tiene que ser distinta de la anterior':'Ha de ser diferent de l\'anterior','Tiene que tener al menos 6 caracteres':'Ha de tenir almenys 6 caràcters','Toca':'Toca',
'Toca el ritmo en la pantalla siguiendo el metrónomo. Antes suenan':'Toca el ritme a la pantalla seguint el metrònom. Abans sonen',
'Toca encima de la línea del instrumento, en el tiempo donde quieras la figura.':'Toca sobre la línia de l\'instrument, al temps on vulguis la figura.',
'Toca un número de arriba para que empiece a sonar desde ahí.':'Toca un número de dalt perquè comenci a sonar des d\'allà.','Toca una parte para añadirla al final':'Toca una part per afegir-la al final',
'Tocar':'Tocar','Todavía no hay canciones.':'Encara no hi ha cançons.','Todos':'Tots','Tu contraseña':'La teva contrasenya',
'Tu sesión ha caducado. Sal (menú → Salir) y vuelve a entrar: tus cambios se guardan en este dispositivo y se recuperan al entrar':'La teva sessió ha caducat. Surt (Perfil → Sortir) i torna a entrar: els teus canvis es desen en aquest dispositiu i es recuperen en entrar',
'Tu usuario':'El teu usuari','Un compás menos':'Un compàs menys','Un compás más':'Un compàs més','Un tiempo menos':'Un temps menys','Un tiempo más':'Un temps més',
'Una canción necesita al menos una sección':'Una cançó necessita almenys una secció','Una vez menos':'Una vegada menys','Una vez más':'Una vegada més','Usar como tempo normal de la canción':'Fer servir com a tempo normal de la cançó',
'Usuario':'Usuari','Usuario o contraseña incorrectos':'Usuari o contrasenya incorrectes','Usuarios':'Usuaris','Vaciar fila de':'Buidar la fila de','Veces':'Vegades','Velocidad':'Velocitat','Versión':'Versió',
'Volumen de':'Volum de','Volver a la lista de canciones':'Tornar a la llista de cançons','Volver a los del grupo':'Tornar als del grup','Volúmenes':'Volums','Vuelves a tener los volúmenes del grupo.':'Tornes a tenir els volums del grup.',
'al compás':'al compàs','aún no ha entrado':'encara no ha entrat','casillas por tiempo)':'caselles per temps)','compases grabados).':'compassos gravats).',
'compases grabados. Ajusta el largo si hace falta.':'compassos gravats. Ajusta la llargada si cal.','dos veces seguidas':'dues vegades seguides','duración':'durada','en los compases':'als compassos',
'fuerte (repe y caja)':'fort (repe i caixa)','normal / abierto':'normal / obert','nueva sección «':'secció nova «',
'para escuchar todos los instrumentos, o el nombre de uno (o varios) para escuchar solo esos.':'per escoltar tots els instruments, o el nom d\'un (o diversos) per escoltar només aquests.',
'partes ·':'parts ·','sin conexión':'sense connexió','tiene que cambiar la contraseña':'ha de canviar la contrasenya','vuelve a ser':'torna a ser','y tendrá que cambiarla':'i l\'haurà de canviar',
'y tendrá que cambiarla al entrar':'i l\'haurà de canviar en entrar','ya no puede entrar':'ja no pot entrar','ya puede entrar. La primera vez su contraseña es':'ja pot entrar. La primera vegada la seva contrasenya és',
'· en bucle':'· en bucle','» todavía está vacía: solo puede sonar el metrónomo.':'» encara és buida: només pot sonar el metrònom.','» usa otra subdivisión: crea una sección nueva.':'» fa servir una altra subdivisió: crea una secció nova.',
'» usa otro compás: solo puede sonar el metrónomo.':'» fa servir un altre compàs: només pot sonar el metrònom.','» y reemplaza lo que tenía':'» i substitueix el que tenia','», en bucle.':'», en bucle.',
'¼ de tiempo':'¼ de temps','½ tiempo':'½ temps','¿Seguro? Toca otra vez':'Segur? Toca una altra vegada','⅓ de tiempo':'⅓ de temps','▶ Reproducir desde aquí':'▶ Reproduir des d\'aquí',
'Lo que escuchas':'El que escoltes','(con los instrumentos que elijas abajo). Tócalo':'(amb els instruments que triïs a sota). Toca-ho','). Revisa y dale a Guardar':'). Revisa-ho i prem Desar',
', columna':', columna',', reemplazando lo que haya.':', substituint el que hi hagi.',': donde empieza a repetirse, la app sabe que termina.':': on comença a repetir-se, l\'app sap que acaba.',
': lo que no quepa se queda fuera.':': el que no hi càpiga es queda fora.',': lo tocaste':': ho vas tocar',': no reconozco el instrumento "':': no reconec l\'instrument "',': símbolo "':': símbol "','" desconocido':'" desconegut',
'Menú':'Menú','Inicio':'Inici','Volver':'Tornar','Siguiente':'Següent','Anterior':'Anterior','Reproducir':'Reproduir','Pausa':'Pausa','Pausar':'Pausar','Volumen':'Volum',
'Escuchar solo este instrumento':'Escoltar només aquest instrument','Silenciar':'Silenciar','Activar':'Activar','Ayuda':'Ajuda','Cerrar sesión':'Tancar la sessió',
'¿Cerrar sesión?':'Vols tancar la sessió?','Sí, salir':'Sí, surt','Nombre visible':'Nom visible','Rol':'Rol','Restablecer contraseña':'Restablir la contrasenya',
'Añadir usuario':'Afegir usuari','Créditos':'Crèdits','Cargar sonido':'Carregar so','Cargar':'Carregar','Probar':'Provar','Borrar':'Esborrar','Mover antes':'Moure abans','Mover después':'Moure després',
'Se pondrá al día':'S\'actualitzarà','Compases pegados':'Compassos enganxats','Sonidos y créditos':'Sons i crèdits','Contraseña actual':'Contrasenya actual',
'Mostrar contraseña':'Mostrar la contrasenya','Ocultar contraseña':'Amagar la contrasenya','Seleccionar':'Seleccionar','Selección':'Selecció','Instrumentos':'Instruments','Todo':'Tot',
'Estructura de la canción':'Estructura de la cançó','Velocidad de reproducción':'Velocitat de reproducció','Hecho':'Fet','Compartir':'Compartir','Avisar a quien falta':'Avisar qui falta','Falta que respondan:':'Falta que responguin:','Responde aquí si vienes o no:':'Respon aquí si vens o no:','Toda la info y confirmación aquí:':'Tota la info i confirmació aquí:','Texto copiado: pégalo en WhatsApp':"Text copiat: enganxa'l a WhatsApp",'Ese bolo ya no está en la agenda':"Aquest bolo ja no és a l'agenda",'Todavía no se ha enviado a los músicos.':"Encara no s'ha enviat als músics.",'Enviada a los músicos':'Enviada als músics','Hay cambios que los músicos aún no ven.':'Hi ha canvis que els músics encara no veuen.','Enviar a los músicos':'Enviar als músics','Arrastra a cada persona a su sitio y toca a alguien para cambiarle el instrumento solo para este bolo. «Guardar» lo deja guardado solo para las caps; los músicos lo ven cuando pulsas «Enviar a los músicos».':"Arrossega cada persona al seu lloc i toca algú per canviar-li l'instrument només per a aquest bolo. «Desar» ho deixa desat només per a les caps; els músics ho veuen quan prems «Enviar als músics».",'Formación enviada a los músicos':'Formació enviada als músics','Formación guardada (solo la ven las caps)':'Formació desada (només la veuen les caps)','Chocalho':'Chocalho','Activa las notificaciones':'Activa les notificacions','Son importantes para avisarte de los bolos nuevos y de sus cambios: la hora, la formación o si te toca otro instrumento.':"Són importants per avisar-te dels bolos nous i dels seus canvis: l'hora, la formació o si et toca un altre instrument.",'Activar notificaciones':'Activar les notificacions','Son importantes para avisarte de los bolos nuevos y de sus cambios. En iPhone, primero instala la app: en Safari toca Compartir → «Añadir a pantalla de inicio» y ábrela desde ahí.':"Són importants per avisar-te dels bolos nous i dels seus canvis. A l'iPhone, primer instal·la l'app: a Safari toca Compartir → «Afegir a la pantalla d'inici» i obre-la des d'allà.",'Notificaciones bloqueadas':'Notificacions bloquejades','Notificaciones: instala la app':"Notificacions: instal·la l'app",'Has bloqueado las notificaciones: actívalas en los ajustes del navegador':'Has bloquejat les notificacions: activa-les a la configuració del navegador','No se activaron las notificaciones':"No s'han activat les notificacions",'Notificaciones activadas ✓':'Notificacions activades ✓','Falta ejecutar el SQL de notificaciones en Supabase':'Falta executar el SQL de notificacions a Supabase','No se pudieron activar las notificaciones':"No s'han pogut activar les notificacions",'No respondiste a tiempo: cuenta como que no vas.':'No vas respondre a temps: compta com que no hi vas.','Responde antes del':'Respon abans del','. Si no contestas, se asumirá que no vas.':'. Si no contestes, es considerarà que no hi vas.','Fecha límite para responder (opcional)':'Data límit per respondre (opcional)','La fecha límite tiene que ser antes del bolo':'La data límit ha de ser abans del bolo','Guardado, pero falta ejecutar el SQL nuevo de la agenda en Supabase':"Desat, però falta executar el SQL nou de l'agenda a Supabase",'Bolo creado':'Bolo creat','En este bolo tocas':'En aquest bolo toques','(en tu perfil:':'(al teu perfil:','Cambiar respuesta':'Canviar la resposta','Hora sin definir':'Hora sense definir','Hora por definir':'Hora per definir','hora por definir':'hora per definir','Cuando pongas la hora, se avisará a quienes van.':'Quan posis l\'hora, s\'avisarà els que hi van.','Hora definida:':'Hora definida:','Hora guardada y aviso enviado a quienes van':'Hora desada i avís enviat als que hi van','Falta ejecutar el SQL de «hora sin definir» en Supabase':'Falta executar el SQL d\'«hora sense definir» a Supabase','Formación ·':'Formació ·','Guardar':'Desar','↑ Sentido de la marcha':'↑ Sentit de la marxa','Colocar automáticamente':'Col·locar automàticament','Sin colocar (toca para añadir):':'Sense col·locar (toca per afegir):','Arrastra a cada persona a su sitio. Toca a alguien para cambiarle el instrumento solo para este bolo. Con borde discontinuo: dijo «quizás».':"Arrossega cada persona al seu lloc. Toca algú per canviar-li l'instrument només per a aquest bolo. Amb vora discontínua: va dir «potser».",'Las jefas todavía no han preparado la formación de este bolo.':"Les caps encara no han preparat la formació d'aquest bolo.",'Quitar de la formación':'Treure de la formació','Su instrumento habitual:':'El seu instrument habitual:','Formación guardada':'Formació desada','No se pudo guardar la formación':"No s'ha pogut desar la formació",'Sin instrumento':'Sense instrument','Nadie colocado todavía':'Encara no hi ha ningú col·locat','Tienes cambios sin guardar en la formación: toca × otra vez para salir sin guardar':'Tens canvis sense desar a la formació: toca × una altra vegada per sortir sense desar','Agenda':'Agenda','Bolos':'Bolos','Avisos':'Avisos','Voy':'Hi vaig','Quizás':'Potser','No voy':'No hi vaig','Vienen':'Venen','No vienen':'No venen','Sin responder':'Sense respondre','Formación':'Formació','Ver formación':'Veure la formació','Nuevo bolo':'Bolo nou','Nuevo aviso':'Avís nou','Nombre del bolo':'Nom del bolo','Ej.: Fiesta mayor de Gràcia':'Ex.: Festa major de Gràcia','Día':'Dia','Lugar':'Lloc','Notas':'Notes','Crear bolo':'Crear el bolo','Título':'Títol','Mensaje':'Missatge','Enviar aviso':"Enviar l'avís",'No hay bolos próximos.':'No hi ha bolos propers.','Ver bolos anteriores (':'Veure bolos anteriors (','Ocultar bolos anteriores':'Amagar bolos anteriors','No hay avisos.':'No hi ha avisos.','Ver bolo':'Veure el bolo','Falta ejecutar agenda.sql en Supabase.':'Falta executar agenda.sql a Supabase.','No se pudo cargar la agenda. Revisa la conexión.':"No s'ha pogut carregar l'agenda. Revisa la connexió.",'Te falta confirmar':'Et falta confirmar','¿Vienes?':'Hi vens?','Ahora no':'Ara no','Bolo guardado':'Bolo desat','Bolo creado y aviso enviado':'Bolo creat i avís enviat','No se pudo guardar el bolo:':"No s'ha pogut desar el bolo:",'Bolo borrado':'Bolo esborrat','No se pudo borrar el bolo':"No s'ha pogut esborrar el bolo",'Pon un título al aviso':"Posa un títol a l'avís",'Aviso enviado':'Avís enviat','No se pudo enviar el aviso':"No s'ha pogut enviar l'avís",'No se pudo borrar el aviso':"No s'ha pogut esborrar l'avís",'No se pudo guardar tu respuesta':"No s'ha pogut desar la teva resposta",'Pon al menos el nombre y el día del bolo':'Posa almenys el nom i el dia del bolo','Nuevo bolo:':'Bolo nou:','Confirma si vienes.':'Confirma si hi vens.','Hora':'Hora','⟲ Empezar bucle aquí':'⟲ Començar el bucle aquí','⟲ Terminar bucle aquí':'⟲ Acabar el bucle aquí','Quitar bucle':'Treure el bucle','⟲ Bucle:':'⟲ Bucle:','compases':'compassos','Versión 1.1 · pruebas':'Versió 1.1 · proves','Versión 1.0':'Versió 1.0','Último cambio:':'Últim canvi:','Anteriores':'Anteriors',
'No se pudo cargar. Si es la primera vez, falta ejecutar sonidos-historial.sql en Supabase.':'No s\'ha pogut carregar. Si és la primera vegada, falta executar sonidos-historial.sql a Supabase.',
'Todavía no hay grabaciones anteriores de este sonido.':'Encara no hi ha gravacions anteriors d\'aquest so.','No se pudo reproducir esa grabación':'No s\'ha pogut reproduir aquesta gravació',
'Grabación recuperada: dale a Guardar para que la tenga todo el grupo':'Gravació recuperada: prem Desar perquè la tingui tot el grup','No se pudo recuperar esa grabación':'No s\'ha pogut recuperar aquesta gravació','En el ordenador':'A l\'ordinador','El primer clic selecciona la casilla y el segundo cambia el golpe.':'El primer clic selecciona la casella i el segon canvia el cop.',
'Flechas: moverte por las casillas.':'Fletxes: moure\'t per les caselles.','Mayúsculas + flechas o Mayúsculas + clic: seleccionar un bloque.':'Majúscules + fletxes o Majúscules + clic: seleccionar un bloc.',
'Ctrl+C copiar, Ctrl+X cortar y Ctrl+V pegar (Cmd en Mac).':'Ctrl+C copiar, Ctrl+X retallar i Ctrl+V enganxar (Cmd a Mac).','Retroceso o Suprimir: vaciar la selección.':'Retrocés o Suprimir: buidar la selecció.',
'Ctrl+Z: deshacer.':'Ctrl+Z: desfer.','Esc: quitar la selección.':'Esc: treure la selecció.','Clic derecho en una casilla: añadir silencio o reproducir desde aquí.':'Clic dret en una casella: afegir silenci o reproduir des d\'aquí.','La primera vez cada persona entra con la contraseña 1234 y la app le pide elegir una nueva.':'La primera vegada cada persona entra amb la contrasenya 1234 i l\'app li demana triar-ne una de nova.','vuelve a ser 1234 y tendrá que cambiarla al entrar':'torna a ser 1234 i l\'haurà de canviar en entrar','ya puede entrar. La primera vez su contraseña es 1234 y tendrá que cambiarla':'ja pot entrar. La primera vegada la seva contrasenya és 1234 i l\'haurà de canviar','Versiones anteriores':'Versions anteriors','Última edición:':'Última edició:','Recuperar':'Recuperar',
'Se guardan las últimas 20 versiones de cada canción. Al recuperar una, se carga en el editor: no cambia nada para el grupo hasta que pulses Guardar.':'Es desen les últimes 20 versions de cada cançó. En recuperar-ne una, es carrega a l\'editor: no canvia res per al grup fins que premis Desar.',
'Todavía no hay versiones anteriores. Se irán guardando cada vez que alguien guarde cambios.':'Encara no hi ha versions anteriors. S\'aniran desant cada vegada que algú desi canvis.',
'No se pudo cargar el historial. Si es la primera vez, falta ejecutar versiones.sql en Supabase.':'No s\'ha pogut carregar l\'historial. Si és la primera vegada, falta executar versiones.sql a Supabase.',
'Versión recuperada: dale a Guardar para quedártela, o Deshacer':'Versió recuperada: prem Desar per quedar-te-la, o Desfer','No se pudo recuperar esa versión':'No s\'ha pogut recuperar aquesta versió','Toca otra vez reproducir para activar el sonido':'Torna a tocar reproduir per activar el so','Primero copia algo con Ctrl+C':'Primer copia alguna cosa amb Ctrl+C','Pegado':'Enganxat','Copiado:':'Copiat:','Cortado:':'Retallat:','Más 1':'Més 1','Más 5':'Més 5','tú':'tu','vacío':'buit','Vacío':'Buit','Aceptar':'D\'acord','Sí':'Sí','No':'No'
};
/* Paraules soltes segures davant d'un número ("Compás 3", "Sección 2"…) */
const WORD={'Compás':'Compàs','compás':'compàs','compases':'compassos','Compases':'Compassos','Sección':'Secció','sección':'secció','Columna':'Columna','tiempos':'temps','tiempo':'temps','veces':'vegades','vez':'vegada','Veces':'Vegades','casillas':'caselles','partes':'parts','parte':'part','Parte':'Part','Versión':'Versió'};
/* Regles per a textos amb variables */
const RX=[
 [/^Enviada a los músicos el (.+) a las (.+)\.$/,(m,d,h)=>`Enviada als músics el ${d} a les ${h}.`],
 [/^Versión ([\d.]+)( · pruebas)?$/,(m,v,p)=>'Versió '+v+(p?' · proves':'')],
 [/^([^()]+?) \((\d+)\)$/,(m,a,n)=>CA[a]?CA[a]+' ('+n+')':m],
 [/^(\S+) paso (\d+)$/,(m,i,n)=>`${i} pas ${n}`],
 [/^(Admin|Director|Jefa|Músico)( · .+)$/,(m,r,x)=>tr(r)+x.replace(/ · tú\b/,' · tu').replace(/ · (.+)$/,(y,z)=>' · '+tr(z))],
 [/^(.*?)(\S+) paso (\d+): (.+)$/,(m,a,i,n,v)=>`${a}${i} pas ${n}: ${tr(v)}`],[/^(.+): escuchar solo este$/,(m,n)=>`${n}: escoltar només aquest`],
 [/^Se escribirá del compás (\d+) al (\d+) en los compases (.+?) de (.+?), reemplazando lo que haya\.(.*)$/,(m,a,b,c,i,r)=>`S'escriuran els compassos ${a} a ${b} als compassos ${c.replace(' a ',' a ')} de ${i}, substituint el que hi hagi.${tr(r)}`],
 [/^Se escribirá el compás (\d+) en los compases (.+?) de (.+?), reemplazando lo que haya\.(.*)$/,(m,a,c,i,r)=>`S'escriurà el compàs ${a} als compassos ${c} de ${i}, substituint el que hi hagi.${tr(r)}`],
 [/^La sección termina en el compás (\d+): lo que no quepa se queda fuera\.$/,(m,n)=>`La secció acaba al compàs ${n}: el que no hi càpiga es queda fora.`],
 [/^Mover (.+) antes$/,(m,n)=>`Moure ${n} abans`],[/^Mover (.+) después$/,(m,n)=>`Moure ${n} després`],
 [/^Silenciar (.+)$/,(m,n)=>`Silenciar ${n}`],[/^Activar (.+)$/,(m,n)=>`Activar ${n}`],[/^Escuchar solo (.+)$/,(m,n)=>`Escoltar només ${n}`],
 [/^Escuchar (.+)$/,(m,n)=>`Escoltar ${n}`],[/^Posición en (.+)$/,(m,n)=>`Posició a ${n}`],[/^Pausar (.+)$/,(m,n)=>`Pausar ${n}`],
 [/^Volumen de (.+)$/,(m,n)=>`Volum de ${n}`],[/^Crear (.+)$/,(m,n)=>`Crear ${n}`],[/^Abrir (.+)$/,(m,n)=>`Obrir ${n}`],[/^Editar (.+)$/,(m,n)=>`Editar ${n}`],
 [/^(\d+) compases?$/,(m,n)=>n==='1'?'1 compàs':`${n} compassos`],[/^(\d+) tiempos?$/,(m,n)=>n==='1'?'1 temps':`${n} temps`],[/^(\d+) veces$/,(m,n)=>`${n} vegades`],
 [/^(\d+) partes?$/,(m,n)=>n==='1'?'1 part':`${n} parts`],[/^(\d+) canciones$/,(m,n)=>`${n} cançons`],[/^(\d+) canción$/,(m,n)=>`${n} cançó`]
];
const KEYS=Object.keys(CA).filter(k=>k.length>=6&&/[\s:·«»(),.]/.test(k)).sort((a,b)=>b.length-a.length);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const FRAG=KEYS.length?new RegExp(KEYS.map(esc).join('|'),'g'):null;
function tr(s){if(!s)return s;const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),a=m[1],t=m[2],z=m[3];if(!t)return s;
 if(Object.prototype.hasOwnProperty.call(CA,t))return a+CA[t]+z;
 for(const [re,f] of RX){const r=t.match(re);if(r)return a+f(...r)+z}
 let o=FRAG?t.replace(FRAG,k=>CA[k]):t;
 o=o.replace(/(^|[\s(])(Compás|compás|compases|Compases|Sección|sección|tiempos|tiempo|veces|vez|casillas|partes|parte|Parte|Versión)(?=\s*\d|\s*$|\s*[)·,.:])/g,(x,p,w)=>p+WORD[w]);
 o=o.replace(/(\d+)\s+(compases|compás|tiempos|tiempo|veces|partes|casillas)\b/g,(x,n,w)=>n+' '+WORD[w]);
 return a+o+z}
const ATTR=['aria-label','title','placeholder'];
let lang='ca';try{lang=localStorage.getItem('laperku-lang')||'ca'}catch(e){}
const origT=new WeakMap(),doneT=new WeakMap(),origA=new WeakMap();
const SKIP='script,style,textarea,input,#songSel,[data-notr],.sc-name,#songTitle,#songName,#meName,#meUser,.ucard b,.urow b';
let busy=false;
function skip(el){return !el||!!(el.closest&&el.closest(SKIP))}
function doText(n){const p=n.parentElement;if(!p||skip(p))return;const v=n.nodeValue;if(doneT.get(n)===v)return;let t=tr(v);if(p.closest('#credits'))t=t.replace(/ y /g,' i ');if(t!==v){origT.set(n,v);busy=true;n.nodeValue=t;busy=false}doneT.set(n,n.nodeValue)}
const SKIPA='script,style,#songSel,[data-notr]';
function doEl(el){if(el.nodeType!==1||(el.closest&&el.closest(SKIPA)))return;let m=origA.get(el);for(const a of ATTR){const v=el.getAttribute(a);if(v==null)continue;const t=tr(v);if(t!==v){if(!m){m={};origA.set(el,m)}if(!(a in m)||m[a+'_t']!==v)m[a]=v;m[a+'_t']=t;busy=true;el.setAttribute(a,t);busy=false}}}
function walk(root){if(root.nodeType===3){doText(root);return}if(root.nodeType!==1)return;doEl(root);if(root.matches(SKIPA))return;const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&n.matches(SKIPA)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode()){n.nodeType===3?doText(n):doEl(n)}}
function unwalk(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;busy=true;while(n=w.nextNode()){if(n.nodeType===3){const o=origT.get(n);if(o!=null&&doneT.get(n)===n.nodeValue)n.nodeValue=o;doneT.delete(n)}else{const m=origA.get(n);if(m)for(const a of ATTR)if(a in m&&n.getAttribute(a)===m[a+'_t'])n.setAttribute(a,m[a]);origA.delete(n)}}busy=false}
const mo=new MutationObserver(ms=>{if(busy||lang!=='ca')return;for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target)}});
function apply(){document.documentElement.lang=lang==='ca'?'ca':'es';if(lang==='ca'){walk(document.body);mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}else{mo.disconnect();unwalk()}}
window.LP_LANG={get:()=>lang,set(l){lang=l==='ca'?'ca':'es';try{localStorage.setItem('laperku-lang',lang)}catch(e){}apply()},t:s=>lang==='ca'?tr(s):s};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
})();
