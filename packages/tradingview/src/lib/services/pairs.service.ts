import { DatafeedConfiguration } from "../../charting_library";

class PairsController {
  public listPair: any[];
  public prefix: string;
  public currentSymbol: string;
  public configurationData: Partial<DatafeedConfiguration> | undefined;

  constructor() {
    this.listPair = [];
    this.prefix = "";
    this.currentSymbol = "";
    this.configurationData = undefined;
  }

  public initListPair(
    initList: any[],
    prefix: string,
    currentSymbol: string,
    configurationData: Partial<DatafeedConfiguration> | undefined,
  ): void {
    this.listPair = initList;
    this.prefix = prefix;
    this.currentSymbol = currentSymbol;
    this.configurationData = configurationData;
  }

  public getListPair() {
    return this.listPair;
  }

  public getPrefix() {
    return this.prefix;
  }

  public getCurrentSymbol() {
    return this.currentSymbol;
  }

  public getConfigDataFeed() {
    return this.configurationData;
  }
}

const pairsControllers = new PairsController();

export { pairsControllers };
