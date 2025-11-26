class Profile
{
    public name: string;
    public skills: Skill[]
    readonly createdAt: string;

    constructor (name: string)  
    {
        this.name=name;
        this.skills = [];
        const now = new Date();
        this.createdAt = now.toString();

    }

    addSkill(skillname:string)
    {
        this.skills.push(new Skill(skillname))
    }

    getSkills()
    {
        return this.skills;
    }
}