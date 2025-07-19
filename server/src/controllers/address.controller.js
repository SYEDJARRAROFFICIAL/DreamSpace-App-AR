import tryCatch from "../utils/tryCatch.js";

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

export const addAddress = tryCatch(async (req, res) => {
    const customer = req.customer;
    const address = req.body;

    console.log("Adding address:", address);

    if (address.type !== 'other') {
        address.label = capitalize(address.type);
    }

    if (address.isDefault) {
        customer.addresses.forEach((addr) => (addr.isDefault = false));
    }

    customer.addresses.push(address);
    await customer.save();

    res.status(201).json({
        message: "Address added successfully",
        addresses: customer.addresses,
    });
});

export const getAddresses = tryCatch(async (req, res) => {
    const customer = req.customer;

    if (!customer.addresses || customer.addresses.length === 0) {
        return res.status(404).json({ message: "No addresses found" });
    }

    res.status(200).json({
        message: "Addresses retrieved successfully",
        addresses: customer.addresses,
    });
});

export const updateAddress = tryCatch(async (req, res) => {
    const customer = req.customer;
    const addressId = req.params.id;
    const newData = req.body;

    const address = customer.addresses.id(addressId);
    if (!address) {
        return res.status(404).json({ message: "Address not found" });
    }

    if (newData.type && newData.type !== 'other') {
        newData.label = newData.type;
    }

    if (newData.isDefault) {
        // Unset previous default
        customer.addresses.forEach((addr) => (addr.isDefault = false));
    }

    Object.assign(address, newData); // update fields
    await customer.save();

    res.status(200).json({
        message: "Address updated",
        addresses: customer.addresses,
    });
});

export const deleteAddress = tryCatch(async (req, res) => {
    const customer = req.customer;
    const addressId = req.params.id;

    const address = customer.addresses.id(addressId);
    if (!address) {
        return res.status(404).json({ message: "Address not found" });
    }

    if (address.isDefault) {
        return res.status(400).json({ message: "Cannot delete default address" });
    }

    customer.addresses = customer.addresses.filter(
        (addr) => addr._id.toString() !== addressId
    );
    await customer.save();

    res.status(200).json({
        message: "Address deleted",
        addresses: customer.addresses,
    });
});

export const setDefaultAddress = tryCatch(async (req, res) => {
    const customer = req.customer;
    const addressId = req.params.id;

    const address = customer.addresses.id(addressId);
    if (!address) {
        return res.status(404).json({ message: "Address not found" });
    }

    customer.addresses.forEach((addr) => (addr.isDefault = false));
    address.isDefault = true;

    await customer.save();

    res.status(200).json({
        message: "Default address set",
        addresses: customer.addresses,
    });
});
