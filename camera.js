export class Camera{
    constructor(map, width, height){
        this.map = map;
        this.width = width;
        this.height = height;
        this.x = 0;
        this.y = 0;
        this.maxX = map.image.width - this.width;
        this.maxY = map.image.height - this.height;
        this.speed = 10
    }

    move(speedX, speedY){
        this.x += speedX * this.speed;
        this.y += speedY * this.speed;

        this.x = Math.max(0, Math.min(this.x, this.maxX));
        this.y = Math.max(0, Math.min(this.y, this.maxY));
    }
}