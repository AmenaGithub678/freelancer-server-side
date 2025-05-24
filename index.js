const express = require('express');
const cors = require('cors');
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req,res)=>{
    res.send('my freelance fusion server is running....')
});

// user:freelance_db
// pass:mfIeQggRCLVKZ1lC
// console.log(process.env.DB_USER);
// console.log(process.env.DB_PASS);

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.otnoonz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// const uri = "mongodb+srv://<db_username>:<db_password>@cluster0.otnoonz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
// Decleare database -(step-1)
 const freelanceCollection = client.db('frelanceDB').collection('tasks')

//Create method declared 
app.post('/tasks', async(req,res)=>{
  const newTask =req.body;
  console.log(newTask);
  const result = await freelanceCollection.insertOne(newTask);
  res.send(result);
});

// get-READ method declared
app.get('/tasks',async(req,res)=>{
  const result = await freelanceCollection.find().toArray()
  res.send(result);
})
// specific data-get
app.get('/tasks/:id', async(req,res)=>{
const id = req.params.id;
 const query = { _id: new ObjectId(id) };

 const result = await freelanceCollection.findOne(query);
 res.send(result);
})

// sort by earliest deadline --with get method
app.get('/tasks/featured', async (req, res) => {
  try {
    const tasks = await freelanceCollection
      .find()
      .sort({ deadline: 1 }) // sorting for earliest deadline
      .limit(6)
      .toArray();

    res.send(tasks);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch featured tasks' });
  }
});


app.patch("/tasks/:id/bid", async (req, res) => {
  const { id } = req.params;
  const result = await freelanceCollection.updateOne(
    { _id: new ObjectId(id) },
    { $inc: { bid: 1 } }
  );
  res.send(result);
});

//get method for ---own data read
app.get('/task/:email',async(req,res)=>{
  const email = req.params.email;
  const query ={email: email}
  const result = await freelanceCollection.find(query).toArray();
  console.log(result,email);
  res.send(result)
  
})

// update - put method
app.put('/tasks/:id', async(req,res)=>{
  const id = req.params.id;
  const filter = { _id: new ObjectId(id) }
    const options = { upsert: true };
    const updateCoffee = req.body;
  const updateDoc = {
      $set: updateCoffee 
    }
    const result = await freelanceCollection.updateOne(filter,updateDoc,options);
      res.send(result);

})


// delete method
app.delete('/tasks/:id',async(req,res)=>{
  console.log(req.params);

  const id = req.params.id;
  const query = {_id: new ObjectId(id)}
    const result = await freelanceCollection.deleteOne(query);
  res.send(result);
})


// Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);





app.listen(port, ()=>{
    console.log(`My freelance fusion server is running on port ${port}`);
})
