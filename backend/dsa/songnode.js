class songnode{
    constructor(song){
        this.data={
            id:song.id,
            title:song.title,
            artist:song.artist,
            url:song.url,
        };
        this.next=null;
        this.prev=null;
}
}
module.exports=songnode;