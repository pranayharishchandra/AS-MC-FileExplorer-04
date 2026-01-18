/**
 * 3️⃣ System design for frontend
Your file explorer is a great start, but FAANG will push:
How would this work with 10,000 nodes?
How do you virtualize?
How do you debounce updates?
How do you sync with backend?
How do you handle permissions?
 */

/**
 * id : Date.now().toString()
 */
import "./styles.css";
import db from "../data/data.json";
import { useEffect, useState } from "react";

export default function App() {
  // console.log(db);

  const [data, setData] = useState([]);

  useEffect(() => {
    setData(db);
  }, []);

  function handleDelete(id, parent) {
    // id: 3, parent: [1,2]
    // console.log("id: ", id, " parent: ", parent);
    const list = structuredClone(data);
    const array = deleteHelper(list, 0, parent, id); // [1,6,7,8] - root
    setData(array);
  }

  function handleAdd(parentId, parent) {
    const name = prompt("write name of the folder");
    const id = crypto.randomUUID();

    const listParent = structuredClone(parent);
    listParent.push(parentId);

    // obj to push in array
    const newFolder = {
      id,
      name,
      isFolder: true,
      children: [],
      parent: listParent,
    };

    const list = structuredClone(data);
    const array = addHelper(list, 0, listParent, newFolder);
    setData(array);
  }

  function addHelper(list, idx, parent, newFolder) {
    if (idx === parent.length) {
      list.push(newFolder);
      return list;
    }

    // we are trying to reach to that node that need to be deleted
    const nodeId = parent[idx]; // node that need to be found out and update it's children with new-filtered-array

    for (let i = 0; i < list.length; i++) {
      const currentNode = list[i];
      if (currentNode.id == nodeId) {
        // recursive call for it's children
        const newChildrenArray = addHelper(
          currentNode.children,
          idx + 1,
          parent,
          newFolder
        );
        currentNode.children = newChildrenArray;
        break;
      }
    }

    return list;
  }

  // list: data, idx:0, parent: [1,2], deleteNodeId: 3
  function deleteHelper(list, idx, parent, deleteNodeId) {
    if (idx === parent.length) {
      // just find that node and filter it and return that filtered array
      // id - folder/file - that needed to be removed
      const newArray = list.filter((obj) => {
        return obj.id !== deleteNodeId;
      });
      return newArray;
    }

    // we are trying to reach to that node that need to be deleted
    const nodeId = parent[idx]; // node that need to be found out and update it's children with new-filtered-array

    for (let i = 0; i < list.length; i++) {
      const currentNode = list[i];
      if (currentNode.id == nodeId) {
        // recursive call for it's children
        const newChildrenArray = deleteHelper(
          currentNode.children,
          idx + 1,
          parent,
          deleteNodeId
        );
        currentNode.children = newChildrenArray;
        break;
      }
    }

    return list;
  }

  return (
    <div className="App">
      <h1>File Explorer</h1>
      {data.length === 0 ? (
        <AddFolder setData={setData} />
      ) : (
        <Print data={data} handleDelete={handleDelete} handleAdd={handleAdd} />
      )}
    </div>
  );
}

function AddFolder({ setData }) {
  function createFolder() {
    const name = prompt("write name of the folder");
    const id = crypto.randomUUID();

    // obj to push in array
    const newFolder = {
      id,
      name,
      isFolder: true,
      children: [],
      parent: [],
    };

    setData([newFolder]);
  }
  return (
    <button onClick={createFolder} style={{ decoration: "none" }}>
      📁
    </button>
  );
}

function Print({ data, handleDelete, handleAdd }) {
  // data is array of objects
  const [Collapse, setCollapse] = useState({});

  function handleCollapse(id) {
    setCollapse((prev) => ({ ...prev, [id]: !prev[id] }));

    // if (!Collapse[id]) {
    //   // collapse it
    //   setCollapse((prev) => {
    //     return { ...prev, [id]: true };
    //   });
    // } else {
    //   // open it
    //   setCollapse((prev) => {
    //     return { ...prev, [id]: false };
    //   });
    // }
  }

  return (
    <div className="folder-content" style={{ "padding-left": "20px" }}>
      {data.map((obj) => {
        if (obj.isFolder) {
          // folder
          return (
            <div key={obj.id} className="result-folder">
              <div className="result">
                <div
                  className="result-name"
                  onClick={() => handleCollapse(obj.id)}
                  style={{
                    cursor: "pointer",
                    textDecoration: `${
                      obj.children.length != 0 ? "underline" : "none"
                    }`,
                  }}
                >
                  {" "}
                  {obj.name + " (" + obj.id + ")"}{" "}
                </div>

                <div className="result-options">
                  <button onClick={() => handleAdd(obj.id, obj.parent)}>
                    📁
                  </button>
                  <button onClick={() => handleDelete(obj.id, obj.parent)}>
                    🗑️
                  </button>
                </div>
              </div>

              {Collapse[obj.id] && (
                // recusively call for the children, assuming they will return the desizired answer JSX
                // Print({ data: obj.children, handleDelete })}
                <Print
                  data={obj.children}
                  handleDelete={handleDelete}
                  handleAdd={handleAdd}
                />
              )}
            </div>
          );
        } else {
          // file
          return (
            <div key={obj.id} className="result result-file">
              <div className="result-name">
                {" "}
                {obj.name + " (" + obj.id + ")"}{" "}
              </div>
              <div className="result-options">
                <button onClick={() => handleDelete(obj.id, obj.parent)}>
                  🗑️
                </button>
              </div>
            </div>
          );
        }
      })}
    </div>
  );
}
