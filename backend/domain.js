exports.processRequest = async function(socket, bodyBuffer){
    // PARSE and VERIFY REQUEST (body : Buffer)
    // tempA:7.50 tempTarget:7.00 heating:0 tempB:1.81
    let success = false
    const time = new Date().getTime()
    const body  = bodyBuffer.toString('utf8', 0, 160)// limit body size
        .replace(/\r|\n/g," ")
    const ip = socket.remoteAddress?.replace(/^.*:/, '')

    //-------------------------------------------------------------------
    // PARSE THE REQUEST
    let result={}
    try{
        const parts = body.split(" ")
        if(parts.length<1) throw "wrong data"

        switch(parts[0]){
            case "fhome": result = parseFridgeHome(time,parts); break;
            default:      result = parseCathouse  (time,parts); break;
        }

        success = true
    }catch(e){
        result = {
            responce : "13", // Incorrect request
            // Save the hacker
            sql : `INSERT INTO hackers (time,ip,body) VALUES(${time},'${ip}','${body}')`
        }
    }

    //-------------------------------------------------------------------
    // PROCESS the parsing result
    // SAVE IN THE DATABASE
    try{
        await db.query(result.sql);
    }catch(e){
        console.log('db saving error, sql: '+result.sql)
    }

    //  WRITE RESPONSE
    socket.write(result.responce);

    // LOG REQUEST
    console.log(
        new Date(time).toISOString()+" "
        + ip.padStart(15, ' ') +"  "
        + body.toString()
        + (success ? (' => '+result.responce) : "")
    )
}

// data ex: fhome 5.3 -21.9 1
const parseFridgeHome = (time,parts)=>{
    if(parts.length!=4) throw "wrong data"

    const cold   = parseFloat(parts[1])
    const frost  = parseFloat(parts[2])
    const engine = parseInt  (parts[3])

    // Save in the database
    sql = 
        `INSERT INTO fhome (time,cold,frost,engine) `
        + `VALUES(${time},${cold},${frost},${engine})`

    // Set responce
    responce = "1"

    return {sql:sql, responce:responce}
}

const parseCathouse = (time,parts)=>{
    if(parts.length!=4) throw "wrong data"

    let data = {}

    readValue(parts[0], "tempA",     Number.parseFloat, data) 
    readValue(parts[1], "tempTarget",Number.parseFloat, data) 
    readValue(parts[2], "heating",   Number.parseInt,   data) 
    readValue(parts[3], "tempB",     Number.parseFloat, data) 

    let reason = 2;// Log reason (1:start, 2:timer, 3:change)

    // Save in the database
    sql = 
        `INSERT INTO sensors (time,ip,tempA,tempTarget,heating,tempB,reason) `
        + `VALUES(${time},'${ip}',${data.tempA},${data.tempTarget},${data.heating},${data.tempB},${reason})`

    // Set responce
    responce = "7"

    return {sql:sql, responce:responce}
}

//-----------------------------------------------------------------------------------
const parseFloat = (string)=>{
    const value = Number.parseFloat(string);  
    if(Number.isNaN(value)) throw "w";
    return value
}
const readValue = (string, name, parseFun, data)=>{
    let parts = string.split(":")
    if(parts.length!=2) throw "w"
    if(name!=parts[0])  throw "w"
    let value = parseFun(parts[1])
    if(Number.isNaN(value)) throw "w"
    // Write to the data object
    data[name] = value
}



// socket.write("HTTP/1.1 200 OK\n");
// socket.write("Content-Type: text/html\n");
// socket.write("Connection: close\n");
// socket.write("\n");
// socket.write("<!DOCTYPE HTML>\n");
// socket.write("<html><body>\r\n");
// socket.write("<h1>hello</h1>\r\n");
// socket.write("</body></html>\r\n");

