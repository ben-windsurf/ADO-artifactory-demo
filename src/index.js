import * as greeter from '@ado-demo/greeter';
console.log('Greeter.describe():');
console.log(typeof greeter.describe === 'function' ? greeter.describe() : JSON.stringify(greeter));
