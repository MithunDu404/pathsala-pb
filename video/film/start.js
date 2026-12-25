(async () => {
  await Promise.all([document.fonts.load('800 100px "Anek Bangla"', '৮মেঘ8clouds'), document.fonts.load('500 60px "Anek Bangla"', 'কa'), document.fonts.load('500 60px Atma', 'ক6W')]);
  window.STEPS = await (await fetch('figures.json')).json();
  S.intro = 1; settle(); await S.start(); S.fontsReady(); window.READY = true;
})();
