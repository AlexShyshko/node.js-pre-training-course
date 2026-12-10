import { AppDataSource } from './data-source';
import { UserEntity } from './entities/user';
import { TodoEntity, TodoStatus } from './entities/todo';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

function getWipeSqlCommand() {
    const tablesToClear = ['todos', 'users'];
    return `TRUNCATE TABLE ${tablesToClear.join(', ')} RESTART IDENTITY CASCADE;`;
}

async function seed() {
    await AppDataSource.initialize();
    const wipeSqlCommand = getWipeSqlCommand();

    try {
        await AppDataSource.query(wipeSqlCommand);
    } catch (error) {
        dh.log(`${(error as Error).message}. Execute the DB migration first.`, dh.COLORS.yellow, dh.BACKGROUNDS.red_bgc);
        await AppDataSource.destroy();
        process.exit(1);
    }

    const demoUsers = [
        { name: 'Donald Trump', email: 'red_master@whitehouse.gov' },
        { name: 'Jack Sparrow', email: 'captain_jack_sparrow@tortugaisland.ht' },
        { name: 'Jeffrey Lebowski', email: 'dude@white_russian_bowling_club.us' },
    ];
    const userRepo = AppDataSource.getRepository(UserEntity);
    const createdUsers = userRepo.create(demoUsers);
    const seedUsers = await userRepo.save(createdUsers);
    const [Donald, Jack, Jeffrey] = seedUsers;

    const demoTodos = [
        {
            title: 'Build the greatest wall ever seen',
            description: 'Nobody builds walls better than me, believe me. Very strong, very tall',
            status: TodoStatus.ACTIVE,
            user: Donald,
        },
        {
            title: 'Fix the failing media',
            description: 'Total fake news! Must post tremendous truth bombs on social media immediately',
            status: TodoStatus.ACTIVE,
            user: Donald,
        },
        {
            title: 'Check ratings',
            description: 'Must be higher than anybody thought possible',
            status: TodoStatus.COMPLETED,
            user: Donald,
        },
        {
            title: 'Acquire a ship',
            description: 'Preferably the Black Pearl, though any seaworthy vessel will suffice',
            status: TodoStatus.COMPLETED,
            user: Jack,
        },
        {
            title: 'Find the rum',
            description: 'Why all the rum is perpetually gone?',
            status: TodoStatus.COMPLETED,
            user: Jack,
        },
        {
            title: 'Locate the last missing medallion',
            description: 'Track down young Will Turne',
            status: TodoStatus.ACTIVE,
            user: Jack,
        },
    ];
    const todoRepo = AppDataSource.getRepository(TodoEntity);
    const createdTodos = todoRepo.create(demoTodos);
    const seedTodos = await todoRepo.save(createdTodos);

    const foundUsers = await userRepo.find({
        order: { id: 'ASC' },
    });
    dh.log('Users are seeded:', dh.BRIGHT_COLORS.green_bright);
    dh.log(foundUsers, dh.BRIGHT_COLORS.yellow_bright);

    const foundTodos = await todoRepo.find({
        relations: { user: true },
        order: { id: 'ASC' },
    });
    dh.log('Todos are seeded:', dh.BRIGHT_COLORS.green_bright);
    dh.log(foundTodos, dh.BRIGHT_COLORS.yellow_bright);

    await AppDataSource.destroy();
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
