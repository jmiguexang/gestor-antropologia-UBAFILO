<div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        <header className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-sky-400" />
                Gestor Académico · Ciencias Antropológicas UBA
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Seguimiento de materias, cátedras, notas, promedios y seminarios.
              </p>
            </div>

            <div>
              {session ? (
                <div className="flex items-center gap-3 bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700">
                  <div onClick={() => setShowAvatarModal(true)} className="relative group cursor-pointer" title="Cambiar avatar">
                    {avatarActual?.img ? (
                      <img src={avatarActual.img} alt={avatarActual.nombre} className="w-8 h-8 rounded-full object-cover border-2 border-sky-400 shadow-sm" />
                    ) : (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-sky-950 bg-sky-300 border-2 border-sky-400">{session.nombre[0]}</div>
                    )}
                    <div className="absolute inset-0 bg-slate-900/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><Camera className="w-3.5 h-3.5 text-white" /></div>
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white leading-tight flex items-center gap-1.5">
                      {session.nombre} {session.apellido}
                      <span className="text-[10px] text-sky-300 font-normal">({avatarActual ? avatarActual.nombre.split(' ')[0] : ''})</span>
                    </p>
                    <p className="text-[10px] text-slate-400">{session.email}</p>
                  </div>
                  <button onClick={() => { setSession(null); }} className="flex items-center gap-1 bg-red-700/80 hover:bg-red-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition ml-2 shadow-sm">
                    <LogOut className="w-3.5 h-3.5" /> Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-slate-800 px-3.5 py-2 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-300 font-semibold">Modo invitado</span>
                  <button onClick={() => setShowAvatarModal(true)} className="flex items-center gap-1 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl transition shadow-sm">
                    <Camera className="w-3.5 h-3.5" /> Avatar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="bg-white border-b border-slate-200 shadow-sm rounded-2xl">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Plan:</span>
                <select
                  value={selectedPlan}
                  onChange={(e) => {
                    const nuevoP = e.target.value;
                    setSelectedPlan(nuevoP);
                    guardarDatosNube(studentData, avatarActual, nuevoP, selectedOrientation);
                  }}
                  className="bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none"
                >
                  {Object.entries(PLANS_DATA).map(([key, p]) => (<option key={key} value={key}>{p.name}</option>))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Orientación:</span>
                <select
                  value={selectedOrientation}
                  onChange={(e) => {
                    const nuevaO = e.target.value;
                    setSelectedOrientation(nuevaO);
                    guardarDatosNube(studentData, avatarActual, selectedPlan, nuevaO);
                  }}
                  className="bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none"
                >
                  <option value="sociocultural">Licenciatura - Sociocultural</option>
                  <option value="arqueologia">Licenciatura - Arqueología</option>
                  {selectedPlan === '2023' && <option value="profesorado">Profesorado en Cs. Antropológicas</option>}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => setShowShareModal(true)} className="flex items-center gap-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition">
                <Share2 className="w-3.5 h-3.5" /> Compartir Historia ({porcentajeAvance}%)
              </button>
              <button onClick={() => setShowSeminarioModal(true)} className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition">
                <Bookmark className="w-3.5 h-3.5" /> Catálogo Seminarios ({seminariosOferta.length})
              </button>
            </div>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-4 pt-2 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <DonutChart
                total={currentMateriasAll.length}
                aprobadas={aprobadasCount}
                regularizadas={regularizadasCount}
                cursando={cursandoCount}
                pendientes={pendientesCount}
                porcentaje={porcentajeAvance}
                horasAprobadas={horasAprobadas}
                horasTotales={denominadorHoras}
              />
            </div>

            <div className="lg:col-span-3 bg-gradient-to-br from-sky-900 to-slate-900 text-white p-5 rounded-2xl shadow-md flex flex-col justify-between border border-sky-950">
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] uppercase tracking-wider text-sky-300 font-bold flex items-center gap-1.5"><Award className="w-4 h-4 text-sky-400" /> Promedio UBA</span>
                  <span className="bg-sky-800/80 text-sky-200 text-[10px] px-2 py-0.5 rounded-full font-semibold">con aplazos</span>
                </div>

                <div className="flex items-baseline gap-1.5 my-0.5">
                  <span className="text-6xl font-black tracking-tight text-white">{promedioGeneralUBA}</span>
                  <span className="text-base font-bold text-sky-300">/ 10</span>
                </div>

                <div className="mt-1.5 bg-sky-950/80 border border-sky-400/30 rounded-xl p-2 text-[10px] text-sky-100 leading-snug flex items-start gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5 fill-rose-400" />
                  <span>El promedio no te define, tranquilx. Vos solo seguí esforzándote que tiempo para mejorar, siempre hay.</span>
                </div>
              </div>

              <button onClick={() => setShowShareModal(true)} className="w-full mt-2.5 bg-white/10 hover:bg-white/20 text-sky-100 border border-sky-400/30 text-[11px] font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-300" /> Tarjeta IG / WhatsApp
              </button>
            </div>

            <div className="lg:col-span-3 bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-black text-slate-700 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500" /> Podio de Notas (Top 3)
                </span>
                <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> {favoritasCount} favs
                </span>
              </div>

              <div className="space-y-2">
                {podioTop3.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">Aún no hay notas cargadas</p>
                ) : (
                  podioTop3.map((item, idx) => {
                    const medallas = ['🥇', '🥈', '🥉'];
                    const coloresBorde = ['border-amber-300 bg-amber-50/50', 'border-slate-300 bg-slate-50', 'border-amber-700/30 bg-amber-950/5'];
                    return (
                      <div key={idx} className={`border rounded-xl p-2 flex items-center justify-between gap-2 ${coloresBorde[idx]}`}>
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-sm shrink-0">{medallas[idx]}</span>
                          <p className="text-[11px] font-bold text-slate-800 truncate" title={item.name}>{item.name}</p>
                        </div>
                        <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md border shadow-2xs shrink-0 text-slate-900">
                          {item.nota}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cbc'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cbc' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> CBC</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cfg'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cfg' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> CFG</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cfo'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cfo' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> {etiquetaBloqueEspecifico}</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('electivas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'electivas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Electivas / Seminarios</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('tesis'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'tesis' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Tesis</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('idiomas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'idiomas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Idiomas</button>
            </div>
            <button onClick={() => setOnlyFavorites(prev => !prev)} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border ${onlyFavorites ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-950' : 'fill-amber-400 text-amber-500'}`} /> Mis Favoritas ({favoritasCount})
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2 uppercase tracking-wide">
                  {onlyFavorites ? <><Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Materias Favoritas</> : <><BookOpen className="w-5 h-5 text-sky-400" /> Bloque: {activeBlock === 'cfo' ? etiquetaBloqueEspecifico : activeBlock.toUpperCase()}</>}
                </h2>
                {!onlyFavorites && (
                  <div className="mt-1 text-[11px] text-sky-200 leading-tight">
                    {activeBlock !== 'tesis' && (
                      <>
                        <p>Carga horaria total del bloque: <strong>{horasTotalBloque} hs</strong></p>
                        <p className="text-emerald-300">Carga horaria avanzada: <strong>{horasAvanzadasBloque} hs</strong></p>
                      </>
                    )}
                    {activeBlock === 'cbc' && (
                      <p className="text-amber-300 mt-0.5">Promedio CBC (con aplazos): <strong>{promedioCBC}</strong></p>
                    )}
                    {activeBlock === 'cfg' && (
                      <p className="text-amber-300 mt-0.5">Promedio CFG (con aplazos): <strong>{promedioCFG}</strong></p>
                    )}
                    {activeBlock === 'cfo' && (
                      <p className="text-amber-300 mt-0.5">Promedio {etiquetaBloqueEspecifico} (con aplazos): <strong>{promedioCFO}</strong></p>
                    )}
                  </div>
                )}
              </div>
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700 shrink-0">{currentBlockMaterias.length} materias</span>
            </div>

            <div className="divide-y divide-slate-100">
              {currentBlockMaterias.map((m) => {
                const st = studentData[selectedPlan]?.[m.id] || { estado: 'pendiente', nota: '', favorita: false };
                const regimenActual = st.regimen || (m.regimen === 'final' ? 'final' : 'promocion');
                const esPromocional = regimenActual === 'promocion';
                const esFavorita = Boolean(st.favorita);
                const esMateriaCBC = cbcIdsSet.has(m.id);

                const customTrim = (st.customName || '').trim();
                const customEsCatedra = customTrim && esValorDeCatedra(customTrim);
                const customEsMateriaElectiva = customTrim && !customEsCatedra;

                const codigoEspecificoPorCatedra =
                  selectedPlan === '2023' && customEsCatedra
                    ? buscarCodigoPorNombreYCatedra(m.name || '', customTrim)
                    : '';

                const codigoPorElectivaElegida =
                  customEsMateriaElectiva
                    ? (buscarCodigoEnCatalogos(customTrim) || buscarCodigoPorNombreYCatedra(customTrim, ''))
                    : '';

                const codigoMateria = (
                  (st.codigoOptativa || '').trim() ||
                  codigoPorElectivaElegida ||
                  codigoEspecificoPorCatedra ||
                  m.codigo ||
                  (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(m.name || '', customTrim || m.catedra || '') : '')
                ).trim();

                const catedraDesdeBD = normalizarEtiquetaCatedra(m.catedra || '');
                const tieneMultiplesCatedras =
                  (Array.isArray(m.catedras) && m.catedras.length > 1) ||
                  (catedraDesdeBD && (catedraDesdeBD.includes('/') || catedraDesdeBD.includes('|') || catedraDesdeBD.includes(';')));

                const catedraElegidaEnLibreta = customEsCatedra ? normalizarEtiquetaCatedra(customTrim) : '';
                const catedraPorElectivaElegida =
                  customEsMateriaElectiva
                    ? normalizarEtiquetaCatedra(buscarCatedraPorCodigoONombre(codigoMateria, customTrim))
                    : '';

                const subtituloCatedraCard =
                  catedraElegidaEnLibreta ||
                  (customEsMateriaElectiva
                    ? [customTrim, catedraPorElectivaElegida].filter(Boolean).join(' · ')
                    : '') ||
                  (!tieneMultiplesCatedras ? catedraDesdeBD : '') ||
                  (selectedPlan === '2023' && !tieneMultiplesCatedras
                    ? normalizarEtiquetaCatedra(buscarCatedraPorCodigoONombre(codigoMateria, m.name || ''))
                    : '');

                const nombreMatCardLower = (m.name || '').toLowerCase();
                const esSeminarioCard =
                  Boolean(m.esCustomSeminario) ||
                  Boolean(st.desdeCatalogoSeminarios) ||
                  nombreMatCardLower.includes('seminario');
                const esSeminarioCard64 =
                  getHorasMateria(m) === 64 &&
                  (esSlotPstCFO(nombreMatCardLower) || esSlotSeminarioOrientacionCFO(nombreMatCardLower));

                const bloqueInferidoCard =
                  (m.bloque || '').toLowerCase() ||
                  (esMateriaCBC ? 'cbc' : '') ||
                  (cfgIdsSet.has(m.id) ? 'cfg' : '') ||
                  (cfoIdsSet.has(m.id) ? 'cfo' : '') ||
                  (onlyFavorites ? activeBlock : '');

                const tipoBadgeCodigo = esSeminarioCard ? 'seminario' : bloqueInferidoCard;

                const etapaLimpia = String(m.etapa || '').trim();
                const etapaSinBloque =
                  bloqueInferidoCard &&
                  normalizarTextoBusqueda(etapaLimpia) === normalizarTextoBusqueda(bloqueInferidoCard)
                    ? ''
                    : etapaLimpia;
                const etapaParaMostrar = onlyFavorites ? '' : etapaSinBloque;

                const iconoModalidadCard =
                  st.modalidadCursada === '100% virtual'
                    ? '💻'
                    : st.modalidadCursada === '100% presencial'
                      ? '🏛️'
                      : st.modalidadCursada === 'Híbrido'
                        ? '🔄'
                        : '🧭';
                const tituloMateriaPrincipal = esMateriaCBC && st.materiaElectivaCBC ? st.materiaElectivaCBC : m.name;

                return (
                  <div key={m.id} className="p-4 sm:p-5 hover:bg-slate-50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {codigoMateria && (
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md border ${getBadgeCodigoStyle(tipoBadgeCodigo)}`}>
                            CÓD. {codigoMateria}
                          </span>
                        )}
                        {etapaParaMostrar && <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{etapaParaMostrar}</span>}
                        {esSeminarioCard64 ? (
                          <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border bg-sky-50 text-sky-800 border-sky-200">
                            {st.modalidadCursada ? `${iconoModalidadCard} Modalidad: ${st.modalidadCursada}` : `${iconoModalidadCard} Modalidad sin elegir`}
                          </span>
                        ) : (
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${esPromocional ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                            {esPromocional ? '✨ Promocional' : '📝 Examen Final Obligatorio'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-start gap-2.5">
                        <button type="button" onClick={() => handleUpdateMateria(m.id, 'favorita', !esFavorita)} className="p-1 rounded-lg hover:bg-amber-50 transition mt-0.5">
                          <Star className={`w-5 h-5 transition ${esFavorita ? 'fill-amber-400 text-amber-500 scale-110' : 'text-slate-300'}`} />
                        </button>
                        <div>
                          <h3 className="font-bold text-slate-800 text-base">{tituloMateriaPrincipal}</h3>
                          {subtituloCatedraCard && (
                            <p className="text-xs font-semibold text-sky-700 mt-0.5">{subtituloCatedraCard}</p>
                          )}
                          {m.docenteAgregado && (
                            <p className="text-xs text-slate-500 mt-0.5">{m.docenteAgregado}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                      {m.esCustomSeminario && (
                        <button onClick={() => handleEliminarSeminarioPersonalizado(m.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"><Trash2 className="w-4 h-4" /></button>
                      )}
                      <button onClick={() => setActiveDetailMateria(m)} className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition">
                        <FileText className="w-3.5 h-3.5 text-sky-600" /> Libreta
                      </button>
                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'pendiente')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'pendiente' || !st.estado ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>Pend.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'cursando')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'cursando' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500'}`}>Curs.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'regularizada')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'regularizada' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500'}`}>Reg.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'aprobada')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'aprobada' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500'}`}>Aprob.</button>
                      </div>
                      {(st.estado === 'aprobada' || ((esMateriaCBC || cfgIdsSet.has(m.id) || cfoIdsSet.has(m.id)) && st.nota !== '')) && (
                        <input type="number" min="0" max="10" placeholder="Nota" value={st.nota || ''} onChange={(e) => handleUpdateMateria(m.id, 'nota', e.target.value)} className="w-12 text-center bg-white border border-emerald-300 text-emerald-900 text-xs font-bold rounded-md py-1" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      <footer className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>Diseñado en estado de <strong>liminidad académica</strong> para Ciencias Antropológicas · FFyL UBA.</p>
        <button onClick={() => setShowDonateModal(true)} className="flex items-center gap-2 bg-white hover:bg-sky-50 text-slate-800 border border-slate-300 px-4 py-2 rounded-xl font-bold transition">
          Invitame un mate 🧉
        </button>
      </footer>

      {showAvatarModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Camera className="w-4 h-4 text-sky-600" /> Elegí tu Antropólogo/a Histórico/a</h3>
              <button onClick={() => setShowAvatarModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
              {AVATARES_ANTROPOLOGIA.map((av) => {
                const esSeleccionado = avatarActual?.id === av.id;
                return (
                  <div key={av.id} onClick={() => handleCambiarAvatar(av)} className={`cursor-pointer rounded-2xl p-3 border text-center transition flex flex-col items-center justify-between space-y-2 ${esSeleccionado ? 'bg-sky-50 border-sky-500 shadow-md ring-2 ring-sky-400' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="relative">
                      <img src={av.img} alt={av.nombre} className="w-16 h-16 rounded-full object-cover shadow-md border-2 border-white" />
                      <span className="absolute -bottom-1 -right-1 text-sm bg-white rounded-full px-1">{av.emoji}</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-xs">{av.nombre}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{av.rol}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showDonateModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 text-center">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">🧉 Reciprocidad puaner</h3>
              <button onClick={() => setShowDonateModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <p className="text-xs text-slate-600">
              En este ciclo constante de <strong>dar, recibir y devolver</strong>, si el gestor te resulta útil para gestionar tu carrera y querés apoyar el proyecto con un mate virtual, ¡muchas gracias!
            </p>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-900 block">Alias de Mercado Pago:</span>
              <div className="flex items-center justify-between bg-white border border-sky-300 rounded-xl px-3.5 py-2.5">
                <span className="text-sm font-black text-slate-800 select-all">{MP_ALIAS}</span>
                <button type="button" onClick={handleCopyAlias} className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg ${copiedAlias ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'}`}>
                  {copiedAlias ? <><Check className="w-3.5 h-3.5" /> ¡Copiado!</> : <><Copy className="w-3.5 h-3.5" /> Copiar</>}
                </button>
              </div>
            </div>
            <button onClick={() => setShowDonateModal(false)} className="w-full bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl">Cerrar</button>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Sparkles className="w-4 h-4 text-sky-600" /> Historia de Avance</h3>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <div className="flex justify-center bg-slate-100 p-3 rounded-2xl border border-slate-200 relative">
              <canvas ref={canvasRef} width={1080} height={1920} className="w-56 h-auto rounded-xl shadow-lg border border-slate-300" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button type="button" onClick={() => setQuoteIndex(prev => prev + 1)} className="flex items-center justify-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-bold py-3 px-3 rounded-xl transition border border-sky-300" title="Cambiar frase">
                <RefreshCw className="w-4 h-4 text-sky-700" /> Cambiar frase
              </button>
              <button type="button" onClick={handleDownloadStory} className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl transition">
                <Download className="w-4 h-4" /> Descargar PNG
              </button>
              <button type="button" onClick={handleNativeShare} className="flex-1 flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold py-3 rounded-xl transition">
                <Share2 className="w-4 h-4" /> Compartir
              </button>
            </div>
          </div>
        </div>
      )}

      {activeDetailMateria && (() => {
        const mat = activeDetailMateria;
        const st = studentData[selectedPlan]?.[mat.id] || {};
        const regimenActual = st.regimen || (mat.regimen === 'final' ? 'final' : 'promocion');
        const esPromocional = regimenActual === 'promocion';

        const esCBC = activeBlock === 'cbc' || cbcIdsSet.has(mat.id);
        const esCFG = activeBlock === 'cfg' || cfgIdsSet.has(mat.id);
        const esCFO = activeBlock === 'cfo' || cfoIdsSet.has(mat.id);
        const esIdioma = activeBlock === 'idiomas';
        const esElectiva = activeBlock === 'electivas';
        const horasMateriaDetalle = getHorasMateria(mat);

        const catedraMateriaBD = normalizarEtiquetaCatedra(mat.catedra || '');
        const opcionesCatedraBD = Array.isArray(mat.catedras) && mat.catedras.length > 0
          ? mat.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
          : (catedraMateriaBD ? [catedraMateriaBD] : []);

        const esElectivaProfCFG = Boolean(esProfesorado2023 && esCFG && mat.esElectivaProfesoradoCFG);
        const orientacionElectivaProfCFG = st.orientacionElectivaCFG || '';
        const opcionesMateriasElectivasProfCFG = ELECTIVAS_CFG_PROFESORADO_2023[orientacionElectivaProfCFG] || [];

        const esElectivaCsEducacionCFE = Boolean(esProfesorado2023 && esCFO && mat.esElectivaCsEducacionCFE);
        const opcionesElectivasEduOcupadasEnOtras = new Set();
        if (esElectivaCsEducacionCFE) {
          CFE_PROFESORADO_2023_MATERIAS.forEach(el => {
            if (el.esElectivaCsEducacionCFE && el.id !== mat.id) {
              const otraVal = studentData[selectedPlan]?.[el.id]?.customName;
              if (OPCIONES_ELECTIVAS_CS_EDUCACION_CFE.includes(otraVal)) {
                opcionesElectivasEduOcupadasEnOtras.add(otraVal);
              }
            }
          });
        }

        const nombreMatLower = (mat.name || '').toLowerCase();
        const esSeminarioCuatrimestral64 =
          horasMateriaDetalle === 64 &&
          (esSlotPstCFO(nombreMatLower) || esSlotSeminarioOrientacionCFO(nombreMatLower));
        const modalidadActual = st.modalidadCursada || '';
        const esSeminarioCargadoCatalogo = Boolean(st.desdeCatalogoSeminarios) || (esSeminarioCuatrimestral64 && Boolean(st.customName));

        const esMateriaMetodologicaEjercicio =
          nombreMatLower.includes('materia metodológica') ||
          nombreMatLower.includes('materia metodologica') ||
          nombreMatLower.includes('ejercicio profesional');

        const esPsicologia1985CFO =
          selectedPlan === '1985' &&
          esCFO &&
          (nombreMatLower.includes('psicología general o evolutiva') ||
            nombreMatLower.includes('psicologia general o evolutiva'));

        const esTeoriaSociologica1985CFO =
          selectedPlan === '1985' &&
          esCFO &&
          (nombreMatLower.includes('teoría sociológica o sociología de la educación') ||
            nombreMatLower.includes('teoria sociologica o sociologia de la educacion'));

        const esElectivaArqueologiaCFO =
          esCFO &&
          (nombreMatLower.includes('materia electiva arqueología') ||
            nombreMatLower.includes('materia electiva arqueologia') ||
            nombreMatLower.includes('electiva arqueología') ||
            nombreMatLower.includes('electiva arqueologia'));

        const materiasElectivasArqCFO = (orientationObj.cfo || []).filter(m => {
          const n = (m.name || '').toLowerCase();
          return (
            n.includes('materia electiva arqueología') ||
            n.includes('materia electiva arqueologia') ||
            n.includes('electiva arqueología') ||
            n.includes('electiva arqueologia')
          );
        });

        const opcionesElectivasOcupadasEnOtras = new Set();
        if (esElectivaArqueologiaCFO) {
          materiasElectivasArqCFO.forEach(el => {
            if (el.id !== mat.id) {
              const otraVal = studentData[selectedPlan]?.[el.id]?.customName;
              if (OPCIONES_ELECTIVAS_ARQUEOLOGIA.includes(otraVal)) {
                opcionesElectivasOcupadasEnOtras.add(otraVal);
              }
            }
          });
        }

        const esElectivaSociocultural =
          selectedOrientation === 'sociocultural' &&
          (esElectiva || nombreMatLower.includes('electiva') || nombreMatLower.includes('área temática') || nombreMatLower.includes('area tematica'));

        const esElectivaLibreUBA =
          esElectivaSociocultural &&
          (nombreMatLower.includes('cualquier orientación') ||
            nombreMatLower.includes('cualquier orientacion') ||
            nombreMatLower.includes('facultad') ||
            nombreMatLower.includes('libre'));

        const esElectivaAreaTematica =
          esElectivaSociocultural && !esElectivaLibreUBA;

        const areaSeleccionada = st.areaTematicaElectiva || '';
        const materiasAreaSeleccionada = AREAS_TEMATICAS_SOCIOCULTURAL[areaSeleccionada] || [];

        const handleSeleccionarElectivaConCodigo = (nombreElectiva) => {
          handleUpdateMateria(mat.id, 'customName', nombreElectiva);
          const codDetectado = nombreElectiva
            ? (buscarCodigoEnCatalogos(nombreElectiva) || buscarCodigoPorNombreYCatedra(nombreElectiva, ''))
            : '';
          handleUpdateMateria(mat.id, 'codigoOptativa', codDetectado || '');
        };

        const p1 = parseFloat(st.parcial1);
        const p2 = parseFloat(st.parcial2);
        const p3 = parseFloat(st.parcial3);

        const f1 = parseFloat(st.final1);
        const f2 = parseFloat(st.final2);
        const f3 = parseFloat(st.final3);

        const instanciasCBC = [p1, p2].filter(n => !isNaN(n) && n >= 0);
        const promedioExactoCBC = instanciasCBC.length === 2 ? (instanciasCBC[0] + instanciasCBC[1]) / 2 : null;
        const notaFinalCBC = promedioExactoCBC !== null ? redondearUBAXXI(promedioExactoCBC) : null;

        const instanciasCFG = (esPromocional ? [p1, p2, p3] : [p1, p2]).filter(n => !isNaN(n) && n >= 0);
        const promedioExactoCFG = instanciasCFG.length > 0
          ? (instanciasCFG.reduce((a, b) => a + b, 0) / instanciasCFG.length)
          : null;
        const notaParcialesCFG = promedioExactoCFG !== null ? redondearFFyL(promedioExactoCFG) : null;

        const intentosFinalesCFG = [f1, f2, f3].filter(n => !isNaN(n) && n >= 0);
        const promedioFinalesCFG = intentosFinalesCFG.length > 0
          ? (intentosFinalesCFG.reduce((a, b) => a + b, 0) / intentosFinalesCFG.length)
          : null;
        const notaFinalAprobadaCFG = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);
        const notaDefinitivaCFG = (notaFinalAprobadaCFG !== undefined && promedioFinalesCFG !== null && promedioExactoCFG !== null)
          ? redondearFFyL((promedioExactoCFG + promedioFinalesCFG) / 2)
          : null;

        const validasParciales = [p1, p2, p3].filter(n => !isNaN(n) && n >= 1);
        const promedioParcialesCalc = validasParciales.length > 0 ? (validasParciales.reduce((a, b) => a + b, 0) / validasParciales.length) : 0;

        const logroPromocion = esCBC
          ? (notaFinalCBC !== null && notaFinalCBC >= 7)
          : esCFG
            ? (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG >= 7)
            : (esPromocional && validasParciales.length >= 2 && promedioParcialesCalc >= 7);

        const vaAFinalIndirectoCBC = esCBC && notaFinalCBC !== null && notaFinalCBC >= 4 && notaFinalCBC < 7;
        const reprobadoParcialesCBC = esCBC && notaFinalCBC !== null && notaFinalCBC < 4;

        const vaAFinalCFG = esCFG && !logroPromocion && (
          (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG >= 4 && notaParcialesCFG < 7) ||
          (!esPromocional && instanciasCFG.length === 2 && notaParcialesCFG !== null && notaParcialesCFG >= 4)
        );
        const reprobadoParcialesCFG = esCFG && (
          (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG < 4) ||
          (!esPromocional && instanciasCFG.length === 2 && notaParcialesCFG !== null && notaParcialesCFG < 4)
        );

        const ocultarTercerParcial = esCBC || (esCFG && !esPromocional);
        const aplazosCBCList = Array.isArray(st.aplazosCBC) ? st.aplazosCBC : [];
        const aplazosCFGList = Array.isArray(st.aplazosCFG) ? st.aplazosCFG : [];
        const aplazosCFOList = Array.isArray(st.aplazosCFO) ? st.aplazosCFO : [];

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-base font-black text-slate-900">{esCBC && st.materiaElectivaCBC ? st.materiaElectivaCBC : mat.name}</h3>
                  {(normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '').trim() || catedraMateriaBD) && (
                    <p className="text-xs font-bold text-sky-700 mt-0.5">
                      {normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '').trim() || catedraMateriaBD}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-500">Configuración, selección de cátedra y notas</p>
                  <p className="text-[11px] font-bold text-sky-800 mt-0.5">Carga horaria asignada: {horasMateriaDetalle} hs</p>
                </div>
                <button onClick={() => setActiveDetailMateria(null)} className="text-slate-400 font-bold text-xl">×</button>
              </div>

              {esSeminarioCargadoCatalogo && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-red-900">
                    ¿Cargaste un seminario que no correspondía? Podés eliminarlo para dejar este espacio vacío.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleVaciarSeminarioEnLibreta(mat.id)}
                    className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Eliminar seminario
                  </button>
                </div>
              )}

              {(() => {
                const textoMateria = `${mat.id || ''} ${mat.name || ''} ${mat.etapa || ''}`.toLowerCase();
                const esOptativa = textoMateria.includes('optativa') && !mat.esCustomSeminario && !esElectivaSociocultural && !esElectivaProfCFG && !esElectivaCsEducacionCFE;

                if (!esOptativa) return null;

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Facultad:</label>
                      <select
                        value={st.facultadElectiva || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar facultad --</option>
                        {FACULTADES_UBA.map((fac) => (
                          <option key={fac} value={fac}>{fac}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Carrera:</label>
                      <input
                        type="text"
                        placeholder="Escribí la carrera..."
                        value={st.carreraElectiva || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Nombre de la materia:</label>
                      <input
                        type="text"
                        placeholder="Escribí el nombre de la materia optativa..."
                        value={st.customName || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                      <input
                        type="text"
                        placeholder="Ej: 17001"
                        value={st.codigoOptativa || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                  </div>
                );
              })()}

              {esIdioma && (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione el Idioma:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Elija el idioma --</option>
                    <option value="Inglés">Inglés</option>
                    <option value="Portugués">Portugués</option>
                    <option value="Francés">Francés</option>
                    <option value="Italiano">Italiano</option>
                    <option value="Alemán">Alemán</option>
                    <option value="Quechua">Quechua</option>
                    <option value="Guaraní">Guaraní</option>
                  </select>
                </div>
              )}

              {esCBC && (() => {
                const esEleccionCBC = esCasilleroElectivoCBC(mat.name);
                const nombreMat = (esEleccionCBC && st.materiaElectivaCBC ? st.materiaElectivaCBC : mat.name).toLowerCase();
                let opcionesCatedras = [];

                if (nombreMat.includes('antropología')) {
                  opcionesCatedras = ['Cátedra Vargas'];
                } else if (nombreMat.includes('filosofía')) {
                  opcionesCatedras = ['Cátedra Beraldi'];
                } else if (nombreMat.includes('sociedad y estado')) {
                  opcionesCatedras = ['Cátedra Denkberg', 'Cátedra Pedrosa'];
                } else if (nombreMat.includes('pensamiento científico')) {
                  opcionesCatedras = ['Cátedra Buacar', 'Cátedra Gimeno', 'Cátedra Perot'];
                } else if (nombreMat.includes('economía')) {
                  opcionesCatedras = ['Cátedra Di Pelino', 'Cátedra Miliá'];
                } else if (nombreMat.includes('psicología')) {
                  opcionesCatedras = ['Cátedra Quattrocchi', 'Cátedra Fiotti'];
                } else if (nombreMat.includes('semiología')) {
                  opcionesCatedras = ['Cátedra Verzero'];
                } else if (nombreMat.includes('sociología')) {
                  opcionesCatedras = ['Cátedra Bustos'];
                } else {
                  opcionesCatedras = ['Cátedra Denkberg', 'Cátedra Pedrosa'];
                }

                const opcionesCbcFinales = opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedras;
                const opcionesElectivasCbcDisponibles = getOpcionesElectivasCBC();

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    {esEleccionCBC && (
                      <div>
                        <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia Electiva del CBC:</label>
                        <select
                          value={st.materiaElectivaCBC || ''}
                          onChange={(e) => {
                            handleUpdateMateria(mat.id, 'materiaElectivaCBC', e.target.value);
                            handleUpdateMateria(mat.id, 'customName', '');
                          }}
                          className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                        >
                          <option value="">-- Seleccionar materia --</option>
                          {opcionesElectivasCbcDisponibles.map((opMat) => (
                            <option key={opMat} value={opMat}>{opMat}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Cátedra del CBC:</label>
                      <select
                        value={normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '')}
                        onChange={(e) => handleUpdateMateria(mat.id, 'customName', normalizarEtiquetaCatedra(e.target.value))}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar cátedra --</option>
                        {opcionesCbcFinales.map((cat, idx) => {
                          const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                          return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                );
              })()}

              {esElectivaProfCFG && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Orientación:</label>
                    <select
                      value={orientacionElectivaProfCFG}
                      onChange={(e) => {
                        handleUpdateMateria(mat.id, 'orientacionElectivaCFG', e.target.value);
                        handleUpdateMateria(mat.id, 'customName', '');
                        handleUpdateMateria(mat.id, 'codigoOptativa', '');
                      }}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar orientación --</option>
                      {Object.keys(ELECTIVAS_CFG_PROFESORADO_2023).map((ori) => (
                        <option key={ori} value={ori}>{ori}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleSeleccionarElectivaConCodigo(e.target.value)}
                      disabled={!orientacionElectivaProfCFG}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">
                        {orientacionElectivaProfCFG ? '-- Seleccionar materia --' : '-- Primero elegí una orientación --'}
                      </option>
                      {opcionesMateriasElectivasProfCFG.map((opcionMat) => (
                        <option key={opcionMat} value={opcionMat}>{opcionMat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                    <input
                      type="text"
                      placeholder="Se completa automáticamente o podés escribirlo..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esCFG && !esElectivaProfCFG && (() => {
                const nombreMat = mat.name.toLowerCase();
                const idMat = mat.id.toLowerCase();
                let opcionesCatedrasCFG = [];

                if (nombreMat.includes('epistemología') || idMat.includes('epistemologia')) {
                  opcionesCatedrasCFG = ['Cátedra Glavich', 'Cátedra Hernández'];
                } else if (nombreMat.includes('historia y teoría de la antropología 1') || nombreMat.includes('historia y teoria de la antropología 1') || idMat.includes('antropologia-1') || idMat.includes('historia-1')) {
                  opcionesCatedrasCFG = ['Cátedra Roca'];
                } else if (nombreMat.includes('historia y teoría de la antropología 2') || nombreMat.includes('historia y teoria de la antropología 2') || idMat.includes('antropologia-2') || idMat.includes('historia-2')) {
                  opcionesCatedrasCFG = ['Cátedra Brac', 'Cátedra Garaño'];
                } else if (nombreMat.includes('problemas de antropología económica') || idMat.includes('economica')) {
                  opcionesCatedrasCFG = ['Cátedra Petz - Scaglia'];
                } else if (nombreMat.includes('problemas de antropología simbólica') || idMat.includes('simbolica')) {
                  opcionesCatedrasCFG = ['Cátedra Wright'];
                } else if (nombreMat.includes('antropología biológica') || idMat.includes('biologica')) {
                  opcionesCatedrasCFG = ['Cátedra Avena'];
                } else if (nombreMat.includes('introducción a la arqueología') || idMat.includes('arqueologia')) {
                  opcionesCatedrasCFG = ['Cátedra Lanza'];
                } else if (nombreMat.includes('arqueología, legislación y comunidad') || idMat.includes('legislacion')) {
                  opcionesCatedrasCFG = ['Cátedra Salerno'];
                } else if (nombreMat.includes('problemas de antropología social y política') || idMat.includes('social-y-politica')) {
                  opcionesCatedrasCFG = ['Cátedra Novaro - Manzano', 'Cátedra Balbi', 'Cátedra Pita'];
                } else {
                  opcionesCatedrasCFG = ['Cátedra por confirmar'];
                }

                const opcionesCfgFinales = opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedrasCFG;

                return (
                  <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la Cátedra del CFG:</label>
                    <select
                      value={normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '')}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', normalizarEtiquetaCatedra(e.target.value))}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar cátedra --</option>
                      {opcionesCfgFinales.map((cat, idx) => {
                        const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                        return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                      })}
                    </select>
                  </div>
                );
              })()}

              {esElectivaCsEducacionCFE && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia Electiva de Cs. de la Educación:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleSeleccionarElectivaConCodigo(e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar materia --</option>
                      {OPCIONES_ELECTIVAS_CS_EDUCACION_CFE.map((opcionMat) => (
                        <option
                          key={opcionMat}
                          value={opcionMat}
                          disabled={opcionesElectivasEduOcupadasEnOtras.has(opcionMat)}
                        >
                          {opcionMat}{opcionesElectivasEduOcupadasEnOtras.has(opcionMat) ? ' (Ya elegida en la otra electiva)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                    <input
                      type="text"
                      placeholder="Se completa automáticamente o podés escribirlo..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esCFO && !esElectivaCsEducacionCFE && (esPsicologia1985CFO ? (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la materia:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Seleccionar opción --</option>
                    {OPCIONES_PSICOLOGIA_1985.map((opcion) => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </select>
                </div>
              ) : esTeoriaSociologica1985CFO ? (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la materia:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Seleccionar opción --</option>
                    {OPCIONES_TEORIA_SOCIOLOGICA_1985.map((opcion) => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </select>
                </div>
              ) : esMateriaMetodologicaEjercicio ? (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la materia:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Seleccionar opción --</option>
                    {OPCIONES_MATERIA_METODOLOGICA_EJERCICIO.map((opcion) => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </select>
                </div>
              ) : esElectivaArqueologiaCFO ? (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Facultad:</label>
                    <select
                      value={st.facultadElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar facultad --</option>
                      {FACULTADES_UBA.map((fac) => (
                        <option key={fac} value={fac}>{fac}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Carrera:</label>
                    <input
                      type="text"
                      placeholder="Escribí la carrera..."
                      value={st.carreraElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Nombre de la materia electiva:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleSeleccionarElectivaConCodigo(e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar opción --</option>
                      {OPCIONES_ELECTIVAS_ARQUEOLOGIA.map((opcion) => (
                        <option
                          key={opcion}
                          value={opcion}
                          disabled={opcionesElectivasOcupadasEnOtras.has(opcion)}
                        >
                          {opcion}{opcionesElectivasOcupadasEnOtras.has(opcion) ? ' (Ya elegida en la otra electiva)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                    <input
                      type="text"
                      placeholder="Escribí el código de la materia..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              ) : (() => {
                const nombreMat = (mat.name || '').toLowerCase();
                const idMat = (mat.id || '').toLowerCase();
                let opcionesCatedrasCFO = [];

                if (nombreMat.includes('sociedades, culturas y estados') || idMat.includes('soc-1')) {
                  opcionesCatedrasCFO = ['Cátedra Estruch - Rodríguez', 'Cátedra Zanolli'];
                } else if (nombreMat.includes('pueblos indígenas americanos') || idMat.includes('soc-2') || idMat.includes('arq-2')) {
                  opcionesCatedrasCFO = ['Cátedra Lenton'];
                } else if (nombreMat.includes('procesos culturales, folklore') || idMat.includes('soc-3')) {
                  opcionesCatedrasCFO = ['Cátedra Fischman', 'Cátedra Crespo'];
                } else if (nombreMat.includes('antropología lingüística') || idMat.includes('soc-4')) {
                  opcionesCatedrasCFO = ['Cátedra Skura - Hecht'];
                } else if (nombreMat.includes('teoría social') || idMat.includes('soc-5')) {
                  opcionesCatedrasCFO = ['Cátedra Cabrera - Murgida'];
                } else if (nombreMat.includes('teorías de la subjetividad') || idMat.includes('soc-6')) {
                  opcionesCatedrasCFO = ['Cátedra Varela - Orellano'];
                } else if (nombreMat.includes('arqueología de áfrica') || idMat.includes('arq-1')) {
                  opcionesCatedrasCFO = ['Cátedra Franco'];
                } else if (nombreMat.includes('arqueología americana y argentina i') || idMat.includes('arq-2')) {
                  opcionesCatedrasCFO = ['Cátedra Mondini'];
                } else if (nombreMat.includes('arqueología americana y argentina ii') || idMat.includes('arq-3')) {
                  opcionesCatedrasCFO = ['Cátedra Williams'];
                } else if (nombreMat.includes('arqueología argentina') || idMat.includes('arq-4')) {
                  opcionesCatedrasCFO = ['Cátedra Scheinsohn'];
                } else if (nombreMat.includes('materiales arqueológicos') || idMat.includes('arq-5')) {
                  opcionesCatedrasCFO = ['Cátedra Sacchi - Borrazo'];
                } else if (nombreMat.includes('geología para arqueólogos') || idMat.includes('arq-6')) {
                  opcionesCatedrasCFO = ['Cátedra Favier Dubois'];
                } else if (nombreMat.includes('teorías arqueológicas contemporáneas') || idMat.includes('arq-7')) {
                  opcionesCatedrasCFO = ['Cátedra Goñi'];
                } else if (nombreMat.includes('modelos y métodos de análisis en arqueología') || idMat.includes('arq-8')) {
                  opcionesCatedrasCFO = ['Cátedra Franco - Manzi'];
                } else if (nombreMat.includes('metodología y técnicas de investigación arqueológica') || idMat.includes('arq-9')) {
                  opcionesCatedrasCFO = ['Cátedra Carballido'];
                } else if (nombreMat.includes('métodos cuantitativos en arqueología') || idMat.includes('arq-10')) {
                  opcionesCatedrasCFO = ['Cátedra Cassiodoro'];
                }

                const opcionesCfoFinales = opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedrasCFO;

                if (opcionesCfoFinales.length > 0) {
                  return (
                    <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                      <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la Cátedra del {etiquetaBloqueEspecifico}:</label>
                      <select
                        value={normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '')}
                        onChange={(e) => handleUpdateMateria(mat.id, 'customName', normalizarEtiquetaCatedra(e.target.value))}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar cátedra --</option>
                        {opcionesCfoFinales.map((cat, idx) => {
                          const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                          return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                        })}
                      </select>
                    </div>
                  );
                }
                return null;
              })())}

              {esElectivaLibreUBA && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Materia Electiva Libre (UBA):</label>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Facultad de la UBA:</span>
                    <select
                      value={st.facultadElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar facultad --</option>
                      {FACULTADES_UBA.map((fac) => (
                        <option key={fac} value={fac}>{fac}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Carrera:</span>
                    <input
                      type="text"
                      placeholder="Escribí la carrera..."
                      value={st.carreraElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Nombre de la materia:</span>
                    <input
                      type="text"
                      placeholder="Escribí el nombre de la materia..."
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Código de la materia:</span>
                    <input
                      type="text"
                      placeholder="Escribí el código de la materia..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esElectivaAreaTematica && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione el Área Temática:</label>
                    <select
                      value={areaSeleccionada}
                      onChange={(e) => {
                        handleUpdateMateria(mat.id, 'areaTematicaElectiva', e.target.value);
                        handleUpdateMateria(mat.id, 'customName', '');
                        handleUpdateMateria(mat.id, 'codigoOptativa', '');
                      }}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar área temática --</option>
                      {Object.keys(AREAS_TEMATICAS_SOCIOCULTURAL).map((area) => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia del Área Temática:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleSeleccionarElectivaConCodigo(e.target.value)}
                      disabled={!areaSeleccionada}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">
                        {areaSeleccionada ? '-- Seleccionar materia --' : '-- Primero elegí un área temática --'}
                      </option>
                      {materiasAreaSeleccionada.map((opcionMat) => (
                        <option key={opcionMat} value={opcionMat}>{opcionMat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                    <input
                      type="text"
                      placeholder="Se completa automáticamente o podés escribirlo..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esElectiva && !esElectivaSociocultural && !mat.esCustomSeminario && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Facultad:</label>
                    <select
                      value={st.facultadElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar facultad --</option>
                      {FACULTADES_UBA.map((fac) => (
                        <option key={fac} value={fac}>{fac}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Carrera:</label>
                    <input
                      type="text"
                      placeholder="Escribí la carrera..."
                      value={st.carreraElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Nombre de la materia:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleSeleccionarElectivaConCodigo(e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold mb-2"
                    >
                      <option value="">-- Seleccionar de la oferta disponible --</option>
                      {seminariosOferta.map(sem => (
                        <option key={sem.id} value={`${sem.nombre} (${sem.docente})`}>
                          {sem.nombre} - {sem.docente} ({getEtiquetaOrientacion(sem.tipo)})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="O escribí el nombre de la materia electiva..."
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de la materia:</label>
                    <input
                      type="text"
                      placeholder="Escribí el código de la materia..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esSeminarioCuatrimestral64 ? (
                <div className="space-y-2 bg-slate-100 p-4 rounded-xl border border-slate-200">
                  <label className="text-xs font-bold uppercase text-slate-800 block">Modalidad de cursada:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['100% virtual', '100% presencial', 'Híbrido'].map((opcionMod) => (
                      <button
                        key={opcionMod}
                        type="button"
                        onClick={() => handleUpdateMateria(mat.id, 'modalidadCursada', opcionMod)}
                        className={`py-2 px-2.5 text-xs font-bold rounded-xl border transition ${modalidadActual === opcionMod ? 'bg-sky-700 text-white border-sky-800 shadow-sm' : 'bg-white text-slate-700 border-slate-200'}`}
                      >
                        {opcionMod}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2 bg-slate-100 p-4 rounded-xl border border-slate-200">
                  <label className="text-xs font-bold uppercase text-slate-800 block">Régimen de la Materia:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateMateria(mat.id, 'regimen', 'promocion')}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${esPromocional ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      ✨ Promocional
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateMateria(mat.id, 'regimen', 'final')}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${!esPromocional ? 'bg-amber-600 text-white border-amber-700 shadow-sm' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      📝 Examen Final Obligatorio
                    </button>
                  </div>
                  {esCBC && (
                    <div className="mt-2 bg-white border border-slate-200 rounded-lg p-2.5 text-[10px] text-slate-600 space-y-1 leading-relaxed">
                      <p className="font-bold text-slate-800">Régimen de Evaluación CBC / UBA XXI:</p>
                      <p>• <strong>Promoción directa:</strong> promedio de las 2 instancias parciales ≥ 7 puntos (sin examen final).</p>
                      <p>• <strong>Promoción indirecta:</strong> promedio entre 4 y 6,99 puntos → rinde examen final (aprueba con ≥ 4; validez de 3 turnos consecutivos).</p>
                      <p>• <strong>Redondeo:</strong> ≥ 0,50 sube; ≤ 0,49 baja; entre 3,01 y 3,99 redondea siempre hacia abajo (3).</p>
                    </div>
                  )}
                  {esCFG && (
                    <div className="mt-2 bg-white border border-slate-200 rounded-lg p-2.5 text-[10px] text-slate-600 space-y-1 leading-relaxed">
                      <p className="font-bold text-slate-800">Régimen de Evaluación CFG (FFyL):</p>
                      <p>• <strong>Promocional:</strong> promedio de 3 parciales ≥ 7 puntos promociona directo (con .5 a favor). Si no llega a 7, rinde final.</p>
                      <p>• <strong>Final obligatorio:</strong> promedio de 2 parciales ≥ 4 puntos habilita a rendir final (con .5 a favor).</p>
                      <p>• <strong>Nota definitiva con final:</strong> se promedian todos los intentos de final rendidos (hasta 3), y ese resultado se promedia con el promedio de parciales.</p>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5"><Users className="w-4 h-4 text-sky-600" /> Periodo y Cursada</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 block mb-1">Año</span>
                    <select
                      value={st.anioCursada || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'anioCursada', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Año --</option>
                      {ANIOS_OPCIONES.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 block mb-1">Cuatrimestre</span>
                    <select
                      value={st.cuatrimestreCursada || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'cuatrimestreCursada', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Período --</option>
                      <option value="1° Cuatrimestre">1° Cuatrimestre</option>
                      <option value="2° Cuatrimestre">2° Cuatrimestre</option>
                      <option value="Anual">Anual</option>
                      <option value="Verano">Verano</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 block mb-1">Comisión / Horario</span>
                    <input
                      type="text"
                      placeholder="Ej: Com. 4 / Lun 19hs"
                      value={st.comision || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'comision', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
                {esSeminarioCuatrimestral64 ? (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-600 block">Docentes del Seminario / PST (hasta 3):</span>
                    {[
                      { docKey: 'docente1', mailKey: 'emailDocente1', label: 'Docente 1' },
                      { docKey: 'docente2', mailKey: 'emailDocente2', label: 'Docente 2' },
                      { docKey: 'docente3', mailKey: 'emailDocente3', label: 'Docente 3' }
                    ].map((slot) => (
                      <div key={slot.docKey} className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder={`${slot.label} (Nombre)`}
                          value={st[slot.docKey] || ''}
                          onChange={(e) => handleUpdateMateria(mat.id, slot.docKey, e.target.value)}
                          className="bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                        <input
                          type="email"
                          placeholder={`Correo ${slot.label.toLowerCase()}`}
                          value={st[slot.mailKey] || ''}
                          onChange={(e) => handleUpdateMateria(mat.id, slot.mailKey, e.target.value)}
                          className="bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-600 block mb-1">Teórico:</span>
                      <input type="text" placeholder="Nombre docente" value={st.docenteTeorico || ''} onChange={(e) => handleUpdateMateria(mat.id, 'docenteTeorico', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs mb-1.5" />
                      <input type="email" placeholder="Correo teórico" value={st.emailTeorico || ''} onChange={(e) => handleUpdateMateria(mat.id, 'emailTeorico', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-600 block mb-1">Práctico:</span>
                      <input type="text" placeholder="Nombre docente" value={st.docentePractico || ''} onChange={(e) => handleUpdateMateria(mat.id, 'docentePractico', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs mb-1.5" />
                      <input type="email" placeholder="Correo práctico" value={st.emailPractico || ''} onChange={(e) => handleUpdateMateria(mat.id, 'emailPractico', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs" />
                    </div>
                  </div>
                )}
              </div>

              {esSeminarioCuatrimestral64 ? (
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-emerald-600" /> Evaluación del Seminario / PST
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 block mb-1">Trabajo práctico (Nota):</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        placeholder="Ej: 8"
                        value={st.trabajoPractico || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'trabajoPractico', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-center font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-600 block mb-1">Trabajo final / Monografía:</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        placeholder="Ej: 9"
                        value={st.trabajoFinal || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'trabajoFinal', e.target.value)}
                        className="w-full bg-white border border-emerald-300 rounded-lg p-2 text-xs text-center font-bold"
                      />
                    </div>
                  </div>

                  <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-amber-900">
                        Aplazos registrados (se suman al promedio general): {aplazosCFOList.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateMateria(mat.id, 'aplazosCFO', [...aplazosCFOList, ''])}
                        className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                      >
                        <Plus className="w-3 h-3" /> Agregar aplazo
                      </button>
                    </div>
                    {aplazosCFOList.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {aplazosCFOList.map((notaAp, idxAp) => (
                          <div key={idxAp} className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-amber-950 w-20">Aplazo {idxAp + 1}:</span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="3.99"
                              placeholder="Nota (0 a 3)"
                              value={notaAp}
                              onChange={(e) => {
                                const copia = [...aplazosCFOList];
                                copia[idxAp] = e.target.value;
                                handleUpdateMateria(mat.id, 'aplazosCFO', copia);
                              }}
                              className="w-28 bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const copia = aplazosCFOList.filter((_, i) => i !== idxAp);
                                handleUpdateMateria(mat.id, 'aplazosCFO', copia);
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Quitar aplazo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {st.trabajoFinal !== '' && !isNaN(parseFloat(st.trabajoFinal)) && (
                    <div className={`p-3 rounded-xl border text-center ${parseFloat(st.trabajoFinal) >= 4 ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'}`}>
                      <p className="text-[11px] font-bold">
                        {parseFloat(st.trabajoFinal) >= 4
                          ? `🎉 Trabajo final aprobado con ${st.trabajoFinal} (pasa como nota definitiva de la materia)`
                          : `⚠️ Nota de trabajo final (${st.trabajoFinal}) menor a 4`}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5"><CheckSquare className="w-4 h-4 text-emerald-600" /> Notas y Cálculo Automático</h4>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1.5">
                      {esCBC ? 'Instancias Parciales CBC (2 parciales):' : esCFG ? (esPromocional ? 'Instancias Parciales CFG (3 parciales):' : 'Instancias Parciales CFG (2 parciales):') : 'Instancias Parciales:'}
                    </span>
                    <div className={`grid ${ocultarTercerParcial ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                      <div><span className="text-[10px] text-slate-500 block text-center">1° Parcial</span><input type="number" step="0.01" min="0" max="10" value={st.parcial1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial1', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                      <div><span className="text-[10px] text-slate-500 block text-center">2° Parcial</span><input type="number" step="0.01" min="0" max="10" value={st.parcial2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial2', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                      {!ocultarTercerParcial && (
                        <div><span className="text-[10px] text-slate-500 block text-center">3° Parcial / TP</span><input type="number" step="0.01" min="0" max="10" value={st.parcial3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial3', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                      )}
                    </div>
                  </div>

                  {esCBC && (
                    <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-amber-900">
                          Aplazos en CBC (se suman al promedio CBC y General): {aplazosCBCList.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'aplazosCBC', [...aplazosCBCList, ''])}
                          className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          <Plus className="w-3 h-3" /> Agregar aplazo
                        </button>
                      </div>
                      {aplazosCBCList.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {aplazosCBCList.map((notaAp, idxAp) => (
                            <div key={idxAp} className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-amber-950 w-20">Aplazo {idxAp + 1}:</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="3.99"
                                placeholder="Nota (0 a 3)"
                                value={notaAp}
                                onChange={(e) => {
                                  const copia = [...aplazosCBCList];
                                  copia[idxAp] = e.target.value;
                                  handleUpdateMateria(mat.id, 'aplazosCBC', copia);
                                }}
                                className="w-28 bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const copia = aplazosCBCList.filter((_, i) => i !== idxAp);
                                  handleUpdateMateria(mat.id, 'aplazosCBC', copia);
                                }}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Quitar aplazo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {esCFG && (
                    <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-amber-900">
                          Aplazos en CFG (se suman al promedio CFG y General): {aplazosCFGList.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'aplazosCFG', [...aplazosCFGList, ''])}
                          className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          <Plus className="w-3 h-3" /> Agregar aplazo
                        </button>
                      </div>
                      {aplazosCFGList.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {aplazosCFGList.map((notaAp, idxAp) => (
                            <div key={idxAp} className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-amber-950 w-20">Aplazo {idxAp + 1}:</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="3.99"
                                placeholder="Nota (0 a 3)"
                                value={notaAp}
                                onChange={(e) => {
                                  const copia = [...aplazosCFGList];
                                  copia[idxAp] = e.target.value;
                                  handleUpdateMateria(mat.id, 'aplazosCFG', copia);
                                }}
                                className="w-28 bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const copia = aplazosCFGList.filter((_, i) => i !== idxAp);
                                  handleUpdateMateria(mat.id, 'aplazosCFG', copia);
                                }}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Quitar aplazo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {esCFO && (
                    <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-amber-900">
                          Aplazos en {etiquetaBloqueEspecifico} (se suman al promedio {etiquetaBloqueEspecifico} y General): {aplazosCFOList.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'aplazosCFO', [...aplazosCFOList, ''])}
                          className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          <Plus className="w-3 h-3" /> Agregar aplazo
                        </button>
                      </div>
                      {aplazosCFOList.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {aplazosCFOList.map((notaAp, idxAp) => (
                            <div key={idxAp} className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-amber-950 w-20">Aplazo {idxAp + 1}:</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="3.99"
                                placeholder="Nota (0 a 3)"
                                value={notaAp}
                                onChange={(e) => {
                                  const copia = [...aplazosCFOList];
                                  copia[idxAp] = e.target.value;
                                  handleUpdateMateria(mat.id, 'aplazosCFO', copia);
                                }}
                                className="w-28 bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const copia = aplazosCFOList.filter((_, i) => i !== idxAp);
                                  handleUpdateMateria(mat.id, 'aplazosCFO', copia);
                                }}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Quitar aplazo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {esCBC && notaFinalCBC !== null && (
                    <div className={`p-3 rounded-xl border text-center space-y-1 ${logroPromocion ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : vaAFinalIndirectoCBC ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-red-50 border-red-300 text-red-900'}`}>
                      <p className="text-[11px] font-bold">
                        Promedio parciales: {promedioExactoCBC.toFixed(2)} → Nota redondeada UBA XXI: <span className="text-sm font-black">{notaFinalCBC}</span>
                      </p>
                      {logroPromocion && (
                        <p className="text-[11px] font-extrabold text-emerald-700">🎉 ¡Promoción directa alcanzada! (≥ 7)</p>
                      )}
                      {vaAFinalIndirectoCBC && (
                        <p className="text-[11px] font-extrabold text-amber-800">📝 Promoción indirecta: habilitado/a a rendir Examen Final (3 turnos consecutivos)</p>
                      )}
                      {reprobadoParcialesCBC && (
                        <p className="text-[11px] font-extrabold text-red-700">⚠️ Promedio menor a 4: debe recursar o rendir examen libre</p>
                      )}
                    </div>
                  )}

                  {esCFG && notaParcialesCFG !== null && (
                    <div className={`p-3 rounded-xl border text-center space-y-1 ${logroPromocion ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : vaAFinalCFG ? 'bg-amber-50 border-amber-300 text-amber-900' : reprobadoParcialesCFG ? 'bg-red-50 border-red-300 text-red-900' : 'bg-sky-50 border-sky-200 text-sky-900'}`}>
                      <p className="text-[11px] font-bold">
                        Promedio parciales ({instanciasCFG.length}/{esPromocional ? 3 : 2}): {promedioExactoCFG.toFixed(2)} → Nota redondeada FFyL: <span className="text-sm font-black">{notaParcialesCFG}</span>
                      </p>
                      {logroPromocion && (
                        <p className="text-[11px] font-extrabold text-emerald-700">🎉 ¡Promoción directa en CFG alcanzada! (≥ 7)</p>
                      )}
                      {vaAFinalCFG && (
                        <p className="text-[11px] font-extrabold text-amber-800">📝 Debe rendir Examen Final (la nota definitiva promedia los intentos de final con los parciales)</p>
                      )}
                      {reprobadoParcialesCFG && (
                        <p className="text-[11px] font-extrabold text-red-700">⚠️ Promedio de parciales menor a 4</p>
                      )}
                      {notaDefinitivaCFG !== null && (
                        <p className="text-[11px] font-black text-emerald-800 pt-1 border-t border-slate-200">
                          ✅ Nota definitiva con final (promedio finales {promedioFinalesCFG.toFixed(2)} + parciales {promedioExactoCFG.toFixed(2)}): {notaDefinitivaCFG}
                        </p>
                      )}
                    </div>
                  )}

                  {!esCBC && !esCFG && logroPromocion && (
                    <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-2.5 rounded-xl text-center">
                      <p className="text-xs font-extrabold">🎉 ¡Promocionaste con {Math.round(promedioParcialesCalc)}!</p>
                    </div>
                  )}

                  {!logroPromocion && (
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-amber-800 block mb-1.5">Instancias Examen Final (hasta 3 intentos):</span>
                      <div className="grid grid-cols-3 gap-2">
                        <div><span className="text-[10px] text-slate-500 block text-center">1° Llamado</span><input type="number" step="0.01" min="0" max="10" value={st.final1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final1', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                        <div><span className="text-[10px] text-slate-500 block text-center">2° Llamado</span><input type="number" step="0.01" min="0" max="10" value={st.final2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final2', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                        <div><span className="text-[10px] text-slate-500 block text-center">3° Llamado</span><input type="number" step="0.01" min="0" max="10" value={st.final3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final3', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs text-center font-bold" /></div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button onClick={() => setActiveDetailMateria(null)} className="w-full bg-slate-900 text-white text-xs font-bold py-3 rounded-xl">Guardar y Cerrar</button>
            </div>
          </div>
        );
      })()}

      {showSeminarioModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Bookmark className="w-4 h-4 text-sky-600" /> Catálogo de Seminarios</h3>
                <p className="text-[11px] text-slate-500">Seleccioná un seminario o PST para asignarlo a tu cursada.</p>
              </div>
              <button onClick={() => setShowSeminarioModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>

            <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-slate-600">Año:</span>
                {['2026', '2025', '2024'].map((yr) => {
                  const activo = !filtroSemAnioInput.trim() && filtroSemAnio === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setFiltroSemAnioInput('');
                        setFiltroSemAnio(activo ? 'todos' : yr);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                        activo
                          ? 'bg-sky-700 text-white border-sky-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {yr}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setFiltroSemAnioInput('');
                    setFiltroSemAnio('todos');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    !filtroSemAnioInput.trim() && filtroSemAnio === 'todos'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Todos
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Otro año..."
                  value={filtroSemAnioInput}
                  onChange={(e) => {
                    setFiltroSemAnioInput(e.target.value);
                    if (e.target.value.trim()) setFiltroSemAnio('todos');
                  }}
                  className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-600 mr-1">Cuatrimestre:</span>
                {[
                  { value: 'todos', label: 'Todos' },
                  { value: '1° Cuatrimestre', label: '1er cuatrimestre' },
                  { value: '2° Cuatrimestre', label: '2do cuatrimestre' },
                  { value: 'Anual', label: 'Anual' },
                  { value: 'Verano', label: 'Verano' }
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFiltroSemCuatrimestre(opt.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      filtroSemCuatrimestre === opt.value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {seminariosFiltrados.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No hay seminarios que coincidan con el filtro seleccionado.
                </div>
              ) : (
                seminariosFiltrados.map((s) => {
                  const codigoSemModal = s.codigo || buscarCodigoPorNombreYCatedra(s.nombre, s.docente) || '';
                  return (
                    <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${getClaseEtiquetaOrientacion(s.tipo)}`}>
                            {getEtiquetaOrientacion(s.tipo)}
                          </span>
                          {esSeminarioPst(s) && (
                            <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                              PST
                            </span>
                          )}
                          {codigoSemModal && (
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${getBadgeCodigoStyle('seminario')}`}>
                              CÓD. {codigoSemModal}
                            </span>
                          )}
                          {(s.anio || s.cuatrimestre) && (
                            <span className="text-[9px] font-semibold text-slate-500">
                              {[s.anio, s.cuatrimestre].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-slate-800 text-xs mt-1">{s.nombre}</p>
                        <p className="text-[11px] text-slate-500">{s.docente}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={() => handleAgregarSeminarioACursada(s)} className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-2 rounded-lg transition shrink-0">+ Agregar</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
