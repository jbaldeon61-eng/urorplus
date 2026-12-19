// Índice por edición diferido hasta la primera consulta vascular.
let ROUTES = {},
  DROUTES = {};
const jobsIndex = {};
function getIndex(ed) {
  if (jobsIndex[ed]) return jobsIndex[ed];
  return (jobsIndex[ed] = resource(ed + 'Index')
    .then((data) => {
      const obj = JSON.parse(new TextDecoder().decode(data.volume));
      if (ed === 'a') ROUTES = obj;
      else DROUTES = obj;
      return obj;
    })
    .catch((err) => {
      delete jobsIndex[ed];
      throw err;
    }));
}
