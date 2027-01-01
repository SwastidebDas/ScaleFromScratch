import cluster from "cluster";
import process from "process";

const numWorkers = 4;

if (cluster.isPrimary) {
    console.log(`Primary process: ${process.pid}`);

    for (let i = 0; i < numWorkers; i++) {
        cluster.fork();
    }

} else {
    // Worker processes run int index.js
    console.log(`Worker process: ${process.pid}`);
    await import("./index.js");
}