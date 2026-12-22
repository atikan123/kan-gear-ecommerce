const pool = require('../config/db');

const findAll = async ({ search, category, sort, limit, offset }) => {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (search) {
        sql += " AND name LIKE ?";
        params.push(`%${search}%`);
    }

    if (category) {
        sql += " AND category_id = ?";
        params.push(category);
    }

    if (sort === "price_desc") {
        sql += ' ORDER BY price DESC, id DESC';
    } else if (sort === "price_asc") {
        sql += ' ORDER BY price ASC, id DESC';
    } else {
        sql += " ORDER BY id DESC";
    }

    sql += " LIMIT ? OFFSET ?";
    params.push(limit + 1, offset);

    const [rows] = await pool.query(sql, params);
    return rows;
};


const findId = async (id) =>{
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?',[id]);
    return rows[0]
}

const createProduct = async ({category_id,name,price,stock_quantity,image_url}) =>{
    const [result] = await pool.query('INSERT INTO products(category_id,name,price,stock_quantity,image_url) VALUES(?,?,?,?,?)',[category_id,name,price,stock_quantity,image_url]);
    return result.insertId;
}

const deleteProduct = async (id) =>{
    const [result] = await pool.query('DELETE FROM products WHERE id = ?',[id]);
    return result.affectedRows
}

const updateProduct = async (id,{category_id,name,price,stock_quantity,image_url}) =>{
    const [result] = await pool.query('UPDATE products SET category_id = ?,name= ?,price=?,stock_quantity=?,image_url=? WHERE id = ?',[category_id,name,price,stock_quantity,image_url,id]);
    return result.affectedRows
}

const restockItems = async (product_id,quantity,db = pool) =>{
    const [result] = await db.query(
        'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
        [quantity,product_id]
    );
    return result.affectedRows;
}
module.exports = {findAll,findId,createProduct,deleteProduct,updateProduct,restockItems}
