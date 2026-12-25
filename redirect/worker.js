/* Sends every other Bigleg address to the front door, keeping the path. */
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect("https://biglegsbalcony.art" + url.pathname + url.search, 302);
  },
};
