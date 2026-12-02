// Tokens remain in this page's memory only. Never persist them or send them to a MyNotes server.
window.myNotes = (() => {
    let token = null, expires = 0, generation = 0;
    const urls = new Set();
    const clientId = "326295053707-f40ph6e40br34gg6lmjrodghfsb80piv.apps.googleusercontent.com";
    function clearMedia() { for (const url of urls) URL.revokeObjectURL(url); urls.clear(); }
    function disconnect() { generation++; token = null; expires = 0; clearMedia(); }
    function connect() {
        disconnect();
        const current = generation;
        return new Promise((resolve, reject) => {
            if (!window.google?.accounts?.oauth2) return reject(new Error("Google sign-in is not loaded. Refresh and try again."));
            const client = google.accounts.oauth2.initTokenClient({
                client_id: clientId,
                scope: "https://www.googleapis.com/auth/drive.appdata",
                callback: response => {
                    if (current !== generation) return reject(new Error("Connection cancelled."));
                    if (response.error || !response.access_token) return reject(new Error("Google authorization was not granted."));
                    token = response.access_token;
                    expires = Date.now() + Number(response.expires_in || 3600) * 1000;
                    resolve(true);
                },
                error_callback: () => reject(new Error("Google sign-in was closed or blocked."))
            });
            client.requestAccessToken({prompt:"select_account"});
        });
    }
    async function request(path) {
        if (!token || Date.now() >= expires - 30000) throw new Error("Google session expired. Connect again.");
        const current = generation;
        const response = await fetch("https://www.googleapis.com/drive/v3/" + path, {
            headers: {Authorization: "Bearer " + token}, cache:"no-store", redirect:"error"
        });
        if (current !== generation) throw new Error("Session changed.");
        if (!response.ok) throw new Error("Google Drive request failed (HTTP " + response.status + ").");
        return response;
    }
    async function account() {
        return (await (await request("about?fields=user(permissionId,emailAddress)")).json()).user;
    }
    async function list() {
        const files = []; let page = "";
        do {
            const q = new URLSearchParams({spaces:"appDataFolder",pageSize:"100",fields:"nextPageToken,files(id,name,size)"});
            if(page) q.set("pageToken",page);
            const result = await (await request("files?" + q)).json();
            files.push(...(result.files || [])); page = result.nextPageToken || "";
        } while(page);
        return files;
    }
    async function read(id) { return await (await request("files/" + encodeURIComponent(id) + "?alt=media")).text(); }
    async function attachment(id, hash, extension) {
        const current = generation;
        const bytes = await (await request("files/" + encodeURIComponent(id) + "?alt=media")).arrayBuffer();
        const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)), x=>x.toString(16).padStart(2,"0")).join("");
        if (current !== generation) throw new Error("Session changed.");
        if(digest !== hash.toLowerCase()) throw new Error("Attachment integrity check failed.");
        const mime = {".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".mp4":"video/mp4",".mov":"video/quicktime",".3gp":"video/3gpp"}[extension];
        if(!mime) throw new Error("Unsupported attachment.");
        const url = URL.createObjectURL(new Blob([bytes],{type:mime})); urls.add(url); return url;
    }
    function download(url, name) {
        if(!urls.has(url)) return;
        const a = document.createElement("a"); a.href=url; a.download=name; a.click();
    }
    function exportText(text, name) {
        const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
        urls.add(url); download(url,name);
    }
    // Build a fresh allowlisted DOM, never insert untrusted report HTML into the live page.
    function renderReport(element, html) {
        const template=document.createElement("template"); template.innerHTML=html || "";
        const allowed=new Set(["P","BR","DIV","SPAN","STRONG","B","EM","I","U","S","H1","H2","H3","H4","UL","OL","LI","BLOCKQUOTE","PRE","CODE","IMG","SUB","SUP"]);
        function copy(node, parent) {
            if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return;}
            if(node.nodeType!==1 || !allowed.has(node.tagName)) return;
            const el=document.createElement(node.tagName.toLowerCase());
            if(node.tagName==="IMG"){
                const src=node.getAttribute("src")||"";
                if(!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(src))return;
                el.src=src; el.alt="Embedded report image";
            }
            for(const property of ["color","backgroundColor","textAlign"]) {
                const value=node.style[property];
                if(value && !/url|var|expression/i.test(value)) el.style[property]=value;
            }
            for(const child of node.childNodes)copy(child,el);
            parent.append(el);
        }
        element.replaceChildren();
        for(const child of template.content.childNodes)copy(child,element);
    }
    function renderDrawing(canvas, json) {
        const d=JSON.parse(json || "[]");
        const strokes=Array.isArray(d)?d:(d.Strokes||d.strokes||[]);
        const w=Math.max(1,Number(d.Width||d.width||1000)), h=Math.max(1,Number(d.Height||d.height||750));
        const scale=Math.min(1600/Math.max(w,h),2);
        canvas.width=Math.max(1,Math.round(w*scale)); canvas.height=Math.max(1,Math.round(h*scale));
        const c=canvas.getContext("2d"); c.fillStyle="white";c.fillRect(0,0,canvas.width,canvas.height);
        const x=p=>Number(p.X??p.x)*canvas.width/1000, y=p=>Number(p.Y??p.y)*canvas.height/1000;
        for(const points of strokes){
            if(!points.length)continue; const p=points[0];
            let colour=p.Color||p.color||"#17375E"; if(/^#[0-9a-f]{8}$/i.test(colour))colour="#"+colour.slice(3)+colour.slice(1,3);
            c.strokeStyle=c.fillStyle=colour;c.lineWidth=Number(p.Size||p.size||3)*scale;c.lineCap=c.lineJoin="round";
            if(p.Text||p.text){c.font=(28*scale)+"px sans-serif";c.fillText(p.Text||p.text,x(p),y(p)+28*scale);continue;}
            c.beginPath();c.moveTo(x(p),y(p));for(const q of points.slice(1))c.lineTo(x(q),y(q));
            if(points.length===1){c.arc(x(p),y(p),c.lineWidth/2,0,Math.PI*2);c.fill();}else c.stroke();
        }
    }
    return {connect,disconnect,account,list,read,attachment,download,exportText,clearMedia,renderReport,renderDrawing,print:()=>window.print()};
})();