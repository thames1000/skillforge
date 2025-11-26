class Skill 
{
    public name: string
    private id: string
    private level: number
    private xp: number

    constructor (name: string)
    {
        this.name=name;
    }

    addXp(amount:number)
    {
        this.xp+=amount;
        this.level=Math.floor(this.xp / 100)  // Default Leveling is linear
    }

    getXp()
    {
        return this.xp;
    }

    getLevel()
    {
        return this.level;
    }

    getId()
    {
        return this.id;  // Unsure if necessary
    }
}