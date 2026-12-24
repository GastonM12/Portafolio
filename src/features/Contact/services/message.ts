interface Wording {
    hi: string;
    hiAlone: string;
    from: string;
    about: string;
    talk: string;
    whys: string[];
    whens: string[];
}

interface Answers {
    name: string;
    company: string;
    why: number;
    when: number;
}

/** Arma el mensaje del cupón. Lo que quedó sin completar no deja huecos raros. */
export const writeMessage = (c: Wording, { name, company, why, when }: Answers) => {
    const who = name.trim();
    const where = company.trim();
    let hello = `${c.hiAlone}.`;
    if (who && where) hello = `${c.hi} ${who}, ${c.from} ${where}.`;
    else if (who || where) hello = `${c.hi} ${who || `${c.from} ${where}`}.`;
    return `${hello} ${c.about} ${c.whys[why]} ${c.talk} ${c.whens[when]}.`;
};
